import { onMount } from "solid-js"
import type { JSX } from "solid-js"
import "./SimpleModal.css"

interface Props {
  onCloseRequest: () => void
  label: string
  closeLabel: string
  children: JSX.Element
}

export function SimpleModal(props: Props) {
  let dialog!: HTMLDialogElement
  onMount(() => dialog.showModal())

  return (
    <dialog
      ref={dialog}
      class="simple-modal-wrap"
      aria-label={props.label}
      on:close={() => props.onCloseRequest()}
      onClick={event => {
        if (event.target === event.currentTarget) dialog.close()
      }}
    >
      <div class="simple-modal bg-white w-full sm:max-w-[500px]">
        <div>{props.children}</div>
      </div>

      <button
        type="button"
        class="simple-modal-button"
        aria-label={props.closeLabel}
        autofocus
        onClick={() => dialog.close()}
      />
    </dialog>
  )
}
