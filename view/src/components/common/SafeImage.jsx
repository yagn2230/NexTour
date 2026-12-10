import { useState } from "react";
import { DEFAULT_IMAGE_FALLBACK, resolveSafeImageUrl } from "../../utils/imageUrl";

export default function SafeImage({
  src,
  fallbackSrc = DEFAULT_IMAGE_FALLBACK,
  alt = "",
  loading = "lazy",
  decoding = "async",
  style,
  onLoad,
  onError,
  ...props
}) {
  const resolvedFallback = resolveSafeImageUrl(fallbackSrc) || DEFAULT_IMAGE_FALLBACK;
  const requestedSrc = resolveSafeImageUrl(src) || resolvedFallback;
  const [imageState, setImageState] = useState({ requestedSrc, currentSrc: requestedSrc, loaded: false });

  if (imageState.requestedSrc !== requestedSrc) {
    setImageState({ requestedSrc, currentSrc: requestedSrc, loaded: false });
  }
  const { currentSrc, loaded } = imageState;

  const handleError = (event) => {
    if (currentSrc !== resolvedFallback) {
      setImageState((current) => ({ ...current, currentSrc: resolvedFallback, loaded: false }));
    }
    onError?.(event);
  };

  const handleLoad = (event) => {
    setImageState((current) => ({ ...current, loaded: true }));
    onLoad?.(event);
  };

  return (
    <img
      {...props}
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onLoad={handleLoad}
      onError={handleError}
      style={{
        ...style,
        backgroundImage: loaded ? undefined : `url("${resolvedFallback}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    />
  );
}
