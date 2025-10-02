import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

// 예약 알림 함수
export const sendBookingNotification = functions.firestore
  .document('tenants/{tenantId}/bookings/{bookingId}')
  .onCreate(async (snap: functions.firestore.QueryDocumentSnapshot, context: functions.EventContext) => {
    const bookingData = snap.data();
    const tenantId = context.params.tenantId;
    
    try {
      // FCM 푸시 알림 전송
      const message = {
        notification: {
          title: '새로운 예약이 있습니다',
          body: `${bookingData.startTime}에 예약이 등록되었습니다.`
        },
        topic: `tenant-${tenantId}-notifications`
      };

      await admin.messaging().send(message);
      
      console.log('Booking notification sent successfully');
    } catch (error) {
      console.error('Error sending booking notification:', error);
    }
  });

// 결제 Webhook 처리 함수
export const handlePaymentWebhook = functions.https.onRequest(async (req: functions.Request, res: functions.Response) => {
  try {
    const { provider, event, data } = req.body;
    
    switch (provider) {
      case 'toss':
        await handleTossWebhook(event, data);
        break;
      case 'iamport':
        await handleIamportWebhook(event, data);
        break;
      case 'stripe':
        await handleStripeWebhook(event, data);
        break;
      default:
        throw new Error('Unsupported payment provider');
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Payment webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Toss Payments Webhook 처리
async function handleTossWebhook(event: string, data: any) {
  const db = admin.firestore();
  
  switch (event) {
    case 'PAYMENT_CONFIRMED':
      await db.collection('payments').doc(data.orderId).update({
        status: 'completed',
        confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
        tossData: data
      });
      break;
    
    case 'PAYMENT_FAILED':
      await db.collection('payments').doc(data.orderId).update({
        status: 'failed',
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
        failReason: data.failReason
      });
      break;
  }
}

// 아임포트 Webhook 처리
async function handleIamportWebhook(event: string, data: any) {
  const db = admin.firestore();
  
  switch (event) {
    case 'paid':
      await db.collection('payments').doc(data.merchant_uid).update({
        status: 'completed',
        confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
        iamportData: data
      });
      break;
    
    case 'failed':
      await db.collection('payments').doc(data.merchant_uid).update({
        status: 'failed',
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
        failReason: data.fail_reason
      });
      break;
  }
}

// Stripe Webhook 처리
async function handleStripeWebhook(event: string, data: any) {
  const db = admin.firestore();
  
  switch (event) {
    case 'payment_intent.succeeded':
      await db.collection('payments').doc(data.metadata.orderId).update({
        status: 'completed',
        confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
        stripeData: data
      });
      break;
    
    case 'payment_intent.payment_failed':
      await db.collection('payments').doc(data.metadata.orderId).update({
        status: 'failed',
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
        failReason: data.last_payment_error?.message
      });
      break;
  }
}

// 주기적 리포트 생성 함수
export const generateWeeklyReport = functions.pubsub
  .schedule('0 9 * * 1') // 매주 월요일 오전 9시
  .timeZone('Asia/Seoul')
  .onRun(async (context: functions.EventContext) => {
    const db = admin.firestore();
    
    try {
      // 모든 테넌트에 대해 주간 리포트 생성
      const tenantsSnapshot = await db.collection('tenants').get();
      
      for (const tenantDoc of tenantsSnapshot.docs) {
        const tenantId = tenantDoc.id;
        await generateTenantWeeklyReport(tenantId);
      }
      
      console.log('Weekly reports generated successfully');
    } catch (error) {
      console.error('Error generating weekly reports:', error);
    }
  });

// 테넌트별 주간 리포트 생성
async function generateTenantWeeklyReport(tenantId: string) {
  const db = admin.firestore();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  try {
    // 지난 주 데이터 조회
    const [bookingsSnapshot, paymentsSnapshot] = await Promise.all([
      db.collection(`tenants/${tenantId}/bookings`)
        .where('createdAt', '>=', weekAgo)
        .get(),
      db.collection(`tenants/${tenantId}/payments`)
        .where('createdAt', '>=', weekAgo)
        .get()
    ]);

    const bookings = bookingsSnapshot.docs.map((doc: admin.firestore.QueryDocumentSnapshot) => doc.data());
    const payments = paymentsSnapshot.docs.map((doc: admin.firestore.QueryDocumentSnapshot) => doc.data());

    // 리포트 데이터 계산
    const report = {
      tenantId,
      period: {
        start: weekAgo,
        end: now
      },
      metrics: {
        totalBookings: bookings.length,
        totalRevenue: payments
          .filter((p: any) => p.status === 'completed')
          .reduce((sum: number, p: any) => sum + (p.amount || 0), 0),
        averageBookingValue: payments.length > 0 
          ? payments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) / payments.length 
          : 0
      },
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    // 리포트 저장
    await db.collection(`tenants/${tenantId}/reports`).add(report);
    
    console.log(`Weekly report generated for tenant: ${tenantId}`);
  } catch (error) {
    console.error(`Error generating report for tenant ${tenantId}:`, error);
  }
}

// 사용자 권한 설정 함수
export const setUserClaims = functions.https.onCall(async (data: any, context: functions.CallableContext) => {
  // 관리자 권한 확인
  if (!context.auth?.token.admin) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only administrators can set user claims'
    );
  }

  const { uid, tenantId, role, permissions } = data;

  try {
    await admin.auth().setCustomUserClaims(uid, {
      tenantId,
      role,
      permissions
    });

    return { success: true };
  } catch (error) {
    console.error('Error setting user claims:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to set user claims'
    );
  }
});