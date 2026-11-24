import {
  Baby,
  BookOpen,
  Car,
  Dumbbell,
  HeartPulse,
  Package,
  Plug,
  Shirt,
  Sofa,
  Sparkles,
  Tv,
  UtensilsCrossed,
} from 'lucide-react';
import React from 'react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'Tv':
      return <Tv className={className} />;
    case 'Plug':
      return <Plug className={className} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'Sofa':
      return <Sofa className={className} />;
    case 'Shirt':
      return <Shirt className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Dumbbell':
      return <Dumbbell className={className} />;
    case 'Baby':
      return <Baby className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    default:
      return <Package className={className} />;
  }
};
