import "./PlayIcon.css"

interface Props {
  label: string
  onClick: () => void
}

export default function PlayIcon(props: Props) {
  return (
    <button
      type="button"
      class="play-icon fill-gray-300"
      aria-label={props.label}
      aria-haspopup="dialog"
      onClick={event => {
        event.currentTarget.focus()
        props.onClick()
      }}
    >
      <svg
        class="play-icon-svg"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        height="96"
        width="96"
        viewBox="0 0 24 24"
      >
        <path d="M12 2c5.514 0 10 4.486 10 10s-4.486 10-10 10-10-4.486-10-10 4.486-10 10-10zm0-2c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-3 17v-10l9 5.146-9 4.854z" />
      </svg>
    </button>
  )
}
