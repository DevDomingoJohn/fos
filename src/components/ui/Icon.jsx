const paths = {
  'arrow-right': ['M4 12h15', 'M13 6l6 6-6 6'],
  'arrow-left': ['M20 12H5', 'M11 6l-6 6 6 6'],
  'arrow-up-right': ['M7 17L17 7', 'M8 7h9v9'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', 'M16.5 16.5L21 21'],
  bag: ['M6 8h12l-1 12H7L6 8Z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  user: ['M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z', 'M5 20c0-3.5 3-6 7-6s7 2.5 7 6'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  trash: ['M4 7h16', 'M9 7V5h6v2', 'M7 7l1 13h8l1-13', 'M10 11v6', 'M14 11v6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12.5l4.5 4.5L19 7'],
  clock: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 8v4.5l3 1.8'],
  bike: ['M6 15.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', 'M18 15.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', 'M9 18.5h6l-2.5-7H9', 'M14 8h2l2 10.5', 'M8 11.5h6'],
  flame: ['M12 3c3 3.8 5 6 5 9a5 5 0 0 1-10 0c0-2 .8-3.2 2-4.4 0 1.8.8 3 2 3 0-2.8.7-5.3 1-7.6Z'],
  edit: ['M4 20h4L18 10l-4-4L4 16v4Z', 'M13.5 6.5l4 4'],
  logout: ['M15 4h4v16h-4', 'M10 8l4 4-4 4', 'M3 12h11'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  star: ['M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9l-5.3 2.7 1.1-5.8L3.5 9.7l5.9-.8L12 3.5Z'],
  alert: ['M12 4l9 16H3L12 4Z', 'M12 10v4', 'M12 17h.01'],
  info: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z', 'M12 11v5', 'M12 8h.01'],
  pin: ['M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z', 'M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z'],
  phone: ['M5 4h4l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2Z'],
  card: ['M3 6h18v12H3V6Z', 'M3 10h18'],
  cash: ['M3 7h18v10H3V7Z', 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2V3Z', 'M9 8h6', 'M9 12h6'],
  dashboard: ['M3 3h7v7H3V3Z', 'M14 3h7v7h-7V3Z', 'M3 14h7v7H3v-7Z', 'M14 14h7v7h-7v-7Z'],
  users: ['M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', 'M3 20c0-3 2.7-5 6-5s6 2 6 5', 'M16 5.5a3 3 0 0 1 0 5.5', 'M18 15c2 .8 3 2.5 3 5'],
  bowl: ['M4 12h16a8 8 0 0 1-16 0Z', 'M8 8c0-1 .5-2 1.5-2.5', 'M13 7c0-1 .5-2 1.5-2.5'],
  spark: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z'],
  filter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
  lock: ['M5 11h14v10H5V11Z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  mail: ['M3 5h18v14H3V5Z', 'M3 7l9 6 9-6'],
  eye: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'],
  'eye-off': ['M3 3l18 18', 'M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.4 3.1', 'M6.2 6.7A15.8 15.8 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 3.9-.9'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  tag: ['M4 4h7l9 9-7 7-9-9V4Z', 'M8 8h.01'],
  chart: ['M4 20V11', 'M10 20V5', 'M16 20v-6', 'M22 20H2'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  printer: ['M7 9V4h10v5', 'M5 9h14v8H5V9Z', 'M7 14h10v6H7v-6Z'],
}

export default function Icon({ name, size = 20, strokeWidth = 1.7, className = '', ...rest }) {
  const shape = paths[name]
  if (!shape) return null
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {shape.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
