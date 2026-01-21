import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        weather: {
          sunny: '#FFD700',
          cloudy: '#B0C4DE',
          rainy: '#4682B4',
          snowy: '#F0F8FF',
        },
      },
    },
  },
  plugins: [],
};

export default config;
