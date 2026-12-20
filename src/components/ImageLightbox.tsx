import { Modal } from './Modal';
import type { OriginalImage } from '../types';

interface ImageLightboxProps {
  open: boolean;
  onClose: () => void;
  title: string;
  images: OriginalImage[];
}

/**
 * 原始记录查看器。
 * 这里只展示用户提供的原始文件：不裁切、不重绘、不做像素化滤镜。
 */
export function ImageLightbox({ open, onClose, title, images }: ImageLightboxProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabel={`${title} · 原始记录`}
      className="lightbox-modal"
      showClose={false}
    >
      <div className="lightbox-head">
        <div>
          <p className="pixel-kicker">ORIGINAL RECORD</p>
          <h2>{title}</h2>
        </div>
        <button type="button" className="icon-close" onClick={onClose} aria-label="关闭原图" data-autofocus>
          ×
        </button>
      </div>
      <div className="lightbox-scroll">
        {images.map((image, index) => (
          <figure className="lightbox-figure" key={`${image.src}-${index}`}>
            <img
              src={image.src}
              alt={image.caption}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <figcaption>{image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Modal>
  );
}
