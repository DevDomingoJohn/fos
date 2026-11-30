import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8">
      <span className="grid size-16 place-items-center rounded-full border border-line bg-paper-2 text-muted">
        <Icon name="bowl" size={28} />
      </span>
      <p className="eyebrow mt-6">404 · Off the menu</p>
      <h1 className="mt-2 font-display text-[clamp(3rem,10vw,5rem)] font-medium leading-[0.95] tracking-[-0.045em]">
        This page is not on the pass.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The link may be old, or the dish was taken off the board. The kitchen is still open.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button to="/">Back home</Button>
        <Button to="/menu" variant="secondary">
          Browse the menu
        </Button>
      </div>
    </div>
  )
}
