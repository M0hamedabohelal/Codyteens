export const SCENE_CONFIG = {
  islands: [
    {
      id: 'understand',
      label: '01 افهم',
      sublabel: 'شرح المنهج بالصوت والصورة',
      position: [-2.4, -0.7, 0.2] as [number, number, number],
      baseColor: '#FAF6EF',
      accentColor: '#C96442',
      targetSection: 'steps',
    },
    {
      id: 'apply',
      label: '02 طبّق',
      sublabel: 'كتابة كود بايثون تفاعلي',
      position: [0.1, 0.3, 0.5] as [number, number, number],
      baseColor: '#DDECE5',
      accentColor: '#0E5E4E',
      targetSection: 'tracks',
    },
    {
      id: 'progress',
      label: '03 تقدّم',
      sublabel: 'امتحانات تابلت ودرجات حقيقية',
      position: [2.4, 1.3, -0.2] as [number, number, number],
      baseColor: '#FAF0D7',
      accentColor: '#C98F2B',
      targetSection: 'pricing',
    },
  ],
  pathPoints: [
    [-2.4, -0.7, 0.2],
    [-1.2, -0.1, 0.35],
    [0.1, 0.3, 0.5],
    [1.3, 0.8, 0.2],
    [2.4, 1.3, -0.2],
  ] as [number, number, number][],
};
