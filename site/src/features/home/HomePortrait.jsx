import { featurePhotoHref } from '../../data/featurePhoto'

const PORTRAIT = featurePhotoHref(import.meta.env.BASE_URL)

/* Portrait plate where farza puts a clip — tall, quiet, no caption. */
export default function HomePortrait() {
  return (
    <figure className="home-portrait">
      <img
        src={PORTRAIT}
        alt="Sandarva"
        width="720"
        height="1280"
        fetchPriority="high"
        decoding="async"
      />
    </figure>
  )
}