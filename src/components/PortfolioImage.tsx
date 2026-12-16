import Image from 'next/image';
import type { Language, PortfolioImage as PortfolioImageData } from '../types';

interface PortfolioImageProps {
  image: PortfolioImageData;
  language: Language;
  title: string;
  sizes: string;
  eager?: boolean;
}

export function PortfolioImage({ image, language, title, sizes, eager = false }: PortfolioImageProps) {
  return (
    <Image src={image.src} width={image.width} height={image.height} alt={`${title} — ${image.label[language]}`} sizes={sizes} loading={eager ? 'eager' : 'lazy'} />
  );
}
