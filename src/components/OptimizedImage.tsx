import React, { useState, useRef, useEffect } from 'react';
import { useResponsiveImage, useLazyImage } from '../utils/imageOptimization';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  responsiveSizes?: number[];
  lazy?: boolean;
  placeholder?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  sizes = '100vw',
  responsiveSizes,
  lazy = true,
  placeholder,
  onLoad,
  onError
}) => {
  const [imageError, setImageError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  
  // 반응형 이미지 최적화
  const { src: optimizedSrc, srcSet, loading: optimizing } = useResponsiveImage(src, responsiveSizes);
  
  // 지연 로딩
  const { loaded, error: lazyError, setImgRef } = useLazyImage(optimizedSrc, 0.1);

  useEffect(() => {
    if (imgRef.current) {
      setImgRef(imgRef.current);
    }
  }, [setImgRef]);

  useEffect(() => {
    if (lazyError || imageError) {
      onError?.(new Error('이미지 로드 실패'));
    }
  }, [lazyError, imageError, onError]);

  const handleLoad = () => {
    onLoad?.();
  };

  const handleError = () => {
    setImageError(true);
  };

  // 로딩 중이거나 지연 로딩이 아직 시작되지 않은 경우
  const showPlaceholder = optimizing || (lazy && !loaded && !lazyError);
  
  // 에러 상태
  const showError = imageError || lazyError;

  if (showError) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center text-gray-500">
          <svg 
            className="w-12 h-12 mx-auto mb-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
            />
          </svg>
          <p className="text-sm">이미지를 불러올 수 없습니다</p>
        </div>
      </div>
    );
  }

  if (showPlaceholder) {
    return (
      <div className={`animate-pulse bg-gray-200 ${className}`}>
        {placeholder ? (
          <img
            src={placeholder}
            alt={`${alt} placeholder`}
            className="w-full h-full object-cover opacity-50"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <svg 
              className="w-8 h-8 text-gray-400 animate-spin" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={lazy ? (loaded ? optimizedSrc : undefined) : optimizedSrc}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      className={`transition-opacity duration-300 ${className} ${
        loaded || !lazy ? 'opacity-100' : 'opacity-0'
      }`}
      onLoad={handleLoad}
      onError={handleError}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
    />
  );
};

export default OptimizedImage;

// Picture 요소를 사용한 더 고급 이미지 컴포넌트
interface PictureImageProps {
  src: string;
  alt: string;
  className?: string;
  webpSrc?: string;
  avifSrc?: string;
  fallbackSrc?: string;
  sizes?: string;
  lazy?: boolean;
}

export const PictureImage: React.FC<PictureImageProps> = ({
  src,
  alt,
  className = '',
  webpSrc,
  avifSrc,
  fallbackSrc,
  sizes = '100vw',
  lazy = true
}) => {
  const [loaded, setLoaded] = useState(false);
  
  return (
    <picture className={className}>
      {avifSrc && (
        <source
          srcSet={avifSrc}
          type="image/avif"
          sizes={sizes}
        />
      )}
      {webpSrc && (
        <source
          srcSet={webpSrc}
          type="image/webp"
          sizes={sizes}
        />
      )}
      <img
        src={fallbackSrc || src}
        alt={alt}
        className={`transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setLoaded(true)}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
      />
    </picture>
  );
};

// 배경 이미지 최적화 Hook
export const useOptimizedBackground = (src: string) => {
  const [backgroundImage, setBackgroundImage] = useState<string>('');
  const { src: optimizedSrc, loading } = useResponsiveImage(src);

  useEffect(() => {
    if (!loading && optimizedSrc) {
      // 이미지 프리로드
      const img = new Image();
      img.onload = () => {
        setBackgroundImage(`url(${optimizedSrc})`);
      };
      img.src = optimizedSrc;
    }
  }, [optimizedSrc, loading]);

  return { backgroundImage, loading };
};