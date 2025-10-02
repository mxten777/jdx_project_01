// Toss Payments 통합
export interface TossPaymentOptions {
  amount: number;
  orderId: string;
  orderName: string;
  customerName?: string;
  customerEmail?: string;
  successUrl: string;
  failUrl: string;
}

export class TossPayments {
  private clientKey: string;

  constructor(clientKey: string) {
    this.clientKey = clientKey;
  }

  async requestPayment(options: TossPaymentOptions) {
    // Toss Payments SDK 로드
    const script = document.createElement('script');
    script.src = 'https://js.tosspayments.com/v1';
    document.head.appendChild(script);

    return new Promise((resolve, reject) => {
      script.onload = () => {
        const tossPayments = (window as any).TossPayments(this.clientKey);
        
        tossPayments.requestPayment('카드', {
          amount: options.amount,
          orderId: options.orderId,
          orderName: options.orderName,
          customerName: options.customerName,
          customerEmail: options.customerEmail,
          successUrl: options.successUrl,
          failUrl: options.failUrl,
        }).then(resolve).catch(reject);
      };
      
      script.onerror = reject;
    });
  }
}

// 아임포트 통합
export interface IamportPaymentOptions {
  pg: string;
  payMethod: string;
  merchantUid: string;
  name: string;
  amount: number;
  buyerEmail?: string;
  buyerName?: string;
  buyerTel?: string;
  buyerAddr?: string;
  buyerPostcode?: string;
}

export class IamportPayments {
  private impCode: string;

  constructor(impCode: string) {
    this.impCode = impCode;
  }

  async requestPayment(options: IamportPaymentOptions) {
    // 아임포트 SDK 로드
    const script = document.createElement('script');
    script.src = 'https://cdn.iamport.kr/v1/iamport.js';
    document.head.appendChild(script);

    return new Promise((resolve, reject) => {
      script.onload = () => {
        const IMP = (window as any).IMP;
        IMP.init(this.impCode);
        
        IMP.request_pay(options, (response: any) => {
          if (response.success) {
            resolve(response);
          } else {
            reject(new Error(response.error_msg));
          }
        });
      };
      
      script.onerror = reject;
    });
  }
}

// Stripe 구독 관리
export class StripeSubscriptions {
  private publishableKey: string;

  constructor(publishableKey: string) {
    this.publishableKey = publishableKey;
  }

  async createCheckoutSession(priceId: string, customerEmail?: string) {
    // Stripe Checkout 세션 생성은 서버에서 처리
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        priceId,
        customerEmail,
      }),
    });

    const session = await response.json();
    
    // Stripe Checkout으로 리다이렉트
    const stripe = (window as any).Stripe(this.publishableKey);
    return stripe.redirectToCheckout({ sessionId: session.id });
  }
}

// Payment Manager - 통합 결제 인터페이스
export class PaymentManager {
  private toss?: TossPayments;
  private iamport?: IamportPayments;
  private stripe?: StripeSubscriptions;

  constructor(config: {
    tossClientKey?: string;
    iamportCode?: string;
    stripePublishableKey?: string;
  }) {
    if (config.tossClientKey) {
      this.toss = new TossPayments(config.tossClientKey);
    }
    if (config.iamportCode) {
      this.iamport = new IamportPayments(config.iamportCode);
    }
    if (config.stripePublishableKey) {
      this.stripe = new StripeSubscriptions(config.stripePublishableKey);
    }
  }

  // 일회성 결제 (Toss, 아임포트)
  async processPayment(provider: 'toss' | 'iamport', options: any) {
    switch (provider) {
      case 'toss':
        if (!this.toss) throw new Error('Toss Payments not configured');
        return this.toss.requestPayment(options);
      
      case 'iamport':
        if (!this.iamport) throw new Error('Iamport not configured');
        return this.iamport.requestPayment(options);
      
      default:
        throw new Error('Unsupported payment provider');
    }
  }

  // 구독 결제 (Stripe)
  async createSubscription(priceId: string, customerEmail?: string) {
    if (!this.stripe) throw new Error('Stripe not configured');
    return this.stripe.createCheckoutSession(priceId, customerEmail);
  }
}