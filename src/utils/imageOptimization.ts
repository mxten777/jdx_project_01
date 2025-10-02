import { useEffect, useState } from 'react';

// 이미지 포맷 지원 체크
export const checkWebPSupport = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const webP = new Image();
    webP.onload = webP.onerror = () => {
      resolve(webP.height === 2);
    };
    webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
  });
};

// AVIF 포맷 지원 체크
export const checkAVIFSupport = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const avif = new Image();
    avif.onload = avif.onerror = () => {
      resolve(avif.height === 2);
    };
    avif.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgABogQEAwgMg8f8D///8WfhwB8+ErK42A=';
  });
};

// 최적 이미지 포맷 반환
export const getOptimalImageFormat = async (originalSrc: string): Promise<string> => {
  const [supportsWebP, supportsAVIF] = await Promise.all([
    checkWebPSupport(),
    checkAVIFSupport()
  ]);

  // 파일 확장자 추출
  const extension = originalSrc.split('.').pop()?.toLowerCase();
  const basePath = originalSrc.replace(/\.[^/.]+$/, '');

  // AVIF > WebP > 원본 순으로 우선순위
  if (supportsAVIF && extension !== 'svg') {
    return `${basePath}.avif`;
  }
  if (supportsWebP && extension !== 'svg') {
    return `${basePath}.webp`;
  }
  return originalSrc;
};

// 이미지 사이즈별 srcSet 생성
export const generateSrcSet = (basePath: string, extension: string, sizes: number[]): string => {
  return sizes
    .map(size => `${basePath}-${size}w.${extension} ${size}w`)
    .join(', ');
};

// 반응형 이미지 Hook
export const useResponsiveImage = (src: string, sizes?: number[]) => {
  const [optimizedSrc, setOptimizedSrc] = useState(src);
  const [srcSet, setSrcSet] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOptimalImage = async () => {
      try {
        const optimal = await getOptimalImageFormat(src);
        setOptimizedSrc(optimal);

        // srcSet 생성 (사이즈가 제공된 경우)
        if (sizes && sizes.length > 0) {
          const extension = optimal.split('.').pop() || 'jpg';
          const basePath = optimal.replace(/\.[^/.]+$/, '');
          const generatedSrcSet = generateSrcSet(basePath, extension, sizes);
          setSrcSet(generatedSrcSet);
        }
      } catch (error) {
        console.warn('이미지 최적화 실패, 원본 사용:', error);
        setOptimizedSrc(src);
      } finally {
        setLoading(false);
      }
    };

    loadOptimalImage();
  }, [src, sizes]);

  return { src: optimizedSrc, srcSet, loading };
};

// 지연 로딩 이미지 Hook
export const useLazyImage = (src: string, threshold = 0.1) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [imgRef, setImgRef] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imgRef) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const img = new Image();
          img.onload = () => {
            setLoaded(true);
            observer.disconnect();
          };
          img.onerror = () => {
            setError(true);
            observer.disconnect();
          };
          img.src = src;
        }
      },
      { threshold }
    );

    observer.observe(imgRef);

    return () => observer.disconnect();
  }, [src, threshold, imgRef]);

  return { loaded, error, setImgRef };
};

// 이미지 압축 유틸리티
export const compressImage = (
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // 비율 유지하면서 리사이즈
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      canvas.width = width;
      canvas.height = height;

      // 이미지 그리기
      ctx?.drawImage(img, 0, 0, width, height);

      // Blob으로 변환
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('이미지 압축 실패'));
          }
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = URL.createObjectURL(file);
  });
};

// 이미지 메타데이터 추출
export interface ImageMetadata {
  width: number;
  height: number;
  size: number;
  type: string;
  aspectRatio: number;
}

export const getImageMetadata = (file: File): Promise<ImageMetadata> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
        type: file.type,
        aspectRatio: img.naturalWidth / img.naturalHeight
      });
    };
    
    img.onerror = () => reject(new Error('이미지 메타데이터 추출 실패'));
    img.src = URL.createObjectURL(file);
  });
};

// 이미지 리사이즈 사이즈 계산
export const calculateOptimalSizes = (viewportWidth: number): number[] => {
  const breakpoints = [320, 640, 768, 1024, 1280, 1536, 1920];
  return breakpoints.filter(size => size <= viewportWidth * 2); // 2x 디스플레이 고려
};