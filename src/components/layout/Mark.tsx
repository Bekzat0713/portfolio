export const markPath =
  'M10 2H43C58 2 61 18 49 25C59 31 50 49 36 49H0ZM22 13L20 21H33C40 21 42 13 35 13ZM18 30L16 38H31C38 38 40 30 33 30ZM51 49L61 2H77L83 25L99 2H116L106 49H92L97 25L81 47H75L69 25L64 49Z'
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 126 51" aria-hidden="true">
      <path d={markPath} fill="currentColor" fillRule="evenodd" />
      <path fill="var(--period,var(--blue))" d="M114 37H126L123 49H111Z" />
    </svg>
  )
}
