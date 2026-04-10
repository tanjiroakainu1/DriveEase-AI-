export type Car = {
  id: string
  make: string
  model: string
  year: number
  /** Daily rental price in PHP used for booking totals. */
  dailyRate: number
  category: string
  image: string
  description: string
}

/** Initial catalog when no saved data exists (browser localStorage). */
export const SEED_CARS: Car[] = [
  {
    id: 'c1',
    make: 'Toyota',
    model: 'Camry',
    year: 2024,
    dailyRate: 52,
    category: 'Sedan',
    image:
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80&auto=format&fit=crop',
    description:
      'Comfortable midsize sedan with great fuel economy and a smooth ride—ideal for city driving and highway trips.',
  },
  {
    id: 'c2',
    make: 'Honda',
    model: 'CR-V',
    year: 2023,
    dailyRate: 68,
    category: 'SUV',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80&auto=format&fit=crop',
    description:
      'Spacious compact SUV with ample cargo room and available AWD for weekend getaways and family travel.',
  },
  {
    id: 'c3',
    make: 'Tesla',
    model: 'Model 3',
    year: 2024,
    dailyRate: 89,
    category: 'Electric',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80&auto=format&fit=crop',
    description:
      'Long-range electric sedan with quick acceleration and minimal running costs for eco-conscious renters.',
  },
  {
    id: 'c4',
    make: 'Ford',
    model: 'Mustang',
    year: 2022,
    dailyRate: 95,
    category: 'Sports',
    image:
      'https://images.unsplash.com/photo-1584345604472-62ec242d0c30?w=800&q=80&auto=format&fit=crop',
    description:
      'Iconic performance coupe—thrilling to drive with bold styling for special occasions and open-road fun.',
  },
]
