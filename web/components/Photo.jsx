export default function Photo({ nom, alt, tailles = "(max-width: 860px) 100vw, 50vw", prioritaire = false, className }) {
  return (
    <img
      className={className}
      src={`/images/${nom}-1280.webp`}
      srcSet={`/images/${nom}-640.webp 640w, /images/${nom}-1280.webp 1280w`}
      sizes={tailles}
      width="1280" height="960" alt={alt}
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : undefined}
      decoding="async"
    />
  );
}
