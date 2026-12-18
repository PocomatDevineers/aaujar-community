import { useEffect, useState, type ImgHTMLAttributes } from "react"

const FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="100%" height="100%" fill="#efe7dc"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia,serif" font-size="72" fill="#7c4f3c" letter-spacing="10">AAUJAR</text></svg>`)}`

type SmartImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src?: string
  fallback?: string
}

export default function SmartImage({
  src,
  fallback = FALLBACK_IMAGE,
  ...props
}: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallback)

  useEffect(() => {
    setCurrentSrc(src || fallback)
  }, [src, fallback])

  return (
    <img
      {...props}
      alt={props.alt ?? ""}
      src={currentSrc}
      srcSet={currentSrc === fallback ? undefined : props.srcSet}
      onError={(event) => {
        if (currentSrc !== fallback) setCurrentSrc(fallback)
        props.onError?.(event)
      }}
    />
  )
}
