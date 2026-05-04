/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      "colors": {
          "surface-container-highest": "#dee3e9",
          "on-secondary-fixed": "#0b1c30",
          "surface-variant": "#dee3e9",
          "outline": "#6e7881",
          "on-secondary-fixed-variant": "#38485d",
          "error": "#ba1a1a",
          "tertiary-fixed-dim": "#ffb86e",
          "tertiary": "#8a5100",
          "on-tertiary-container": "#4d2b00",
          "on-primary": "#ffffff",
          "on-tertiary": "#ffffff",
          "on-primary-fixed": "#001e2f",
          "surface-bright": "#f6faff",
          "primary": "#2F2FE4",
          "on-secondary": "#ffffff",
          "outline-variant": "#bec8d2",
          "tertiary-container": "#de8712",
          "surface-dim": "#d6dae0",
          "surface-container-high": "#e4e8ee",
          "on-secondary-container": "#54647a",
          "surface-tint": "#2F2FE4",
          "inverse-primary": "#89ceff",
          "secondary-fixed": "#d3e4fe",
          "on-tertiary-fixed": "#2c1600",
          "surface-container-low": "#f0f4fa",
          "inverse-surface": "#2c3135",
          "on-surface-variant": "#3e4850",
          "on-error": "#ffffff",
          "on-tertiary-fixed-variant": "#693c00",
          "inverse-on-surface": "#edf1f7",
          "secondary": "#505f76",
          "primary-fixed": "#e0e0ff",
          "secondary-fixed-dim": "#b7c8e1",
          "on-background": "#171c20",
          "on-error-container": "#93000a",
          "on-primary-container": "#000051",
          "error-container": "#ffdad6",
          "surface": "#f6faff",
          "primary-fixed-dim": "#89ceff",
          "on-surface": "#171c20",
          "background": "#f6faff",
          "surface-container-lowest": "#ffffff",
          "primary-container": "#2F2FE4",
          "surface-container": "#eaeef4",
          "secondary-container": "#d0e1fb",
          "on-primary-fixed-variant": "#00006e",
          "tertiary-fixed": "#ffdcbd"
      },
      "borderRadius": {
          "DEFAULT": "0.25rem",
          "lg": "0.5rem",
          "xl": "0.75rem",
          "full": "9999px"
      },
      "spacing": {
          "xl": "64px",
          "sm": "12px",
          "sidebar_width": "280px",
          "md": "24px",
          "xs": "4px",
          "max_content_width": "1440px",
          "lg": "40px",
          "base": "8px"
      },
      "fontFamily": {
          "body-md": ["Work Sans"],
          "body-lg": ["Work Sans"],
          "label-caps": ["Work Sans"],
          "h3": ["Work Sans"],
          "h2": ["Work Sans"],
          "display": ["Work Sans"],
          "body-sm": ["Work Sans"],
          "h1": ["Work Sans"]
      },
      "fontSize": {
          "body-md": ["16px", {"lineHeight": "1.5", "fontWeight": "400"}],
          "body-lg": ["18px", {"lineHeight": "1.6", "fontWeight": "400"}],
          "label-caps": ["12px", {"lineHeight": "1.2", "letterSpacing": "0.05em", "fontWeight": "600"}],
          "h3": ["20px", {"lineHeight": "1.4", "fontWeight": "500"}],
          "h2": ["24px", {"lineHeight": "1.3", "fontWeight": "600"}],
          "display": ["48px", {"lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "700"}],
          "body-sm": ["14px", {"lineHeight": "1.5", "fontWeight": "400"}],
          "h1": ["32px", {"lineHeight": "1.2", "fontWeight": "600"}]
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-in': 'slideIn 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    }
  },
  plugins: [],
}
