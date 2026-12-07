import { afterEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { removeInStorage, setInStorage } from "@/storage"
import { useStorage } from "@/react"

function Theme({ storageKey = "theme" }: { storageKey?: string }) {
  const theme = useStorage(storageKey, "light")
  return <p data-testid="theme">{theme}</p>
}

function Prefs() {
  const prefs = useStorage("prefs", { dense: false })
  return <p data-testid="prefs">{String(prefs.dense)}</p>
}

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe("useStorage", () => {
  it("returns the fallback when the key is not set", () => {
    render(<Theme />)
    expect(screen.getByTestId("theme").textContent).toBe("light")
  })

  it("returns the stored value", () => {
    setInStorage("theme", "dark")
    render(<Theme />)
    expect(screen.getByTestId("theme").textContent).toBe("dark")
  })

  it("re-renders subscribed components on setInStorage and removeInStorage", () => {
    render(<Theme />)

    act(() => setInStorage("theme", "dark"))
    expect(screen.getByTestId("theme").textContent).toBe("dark")

    act(() => removeInStorage("theme"))
    expect(screen.getByTestId("theme").textContent).toBe("light")
  })

  it("ignores writes to other keys", () => {
    let renders = 0
    function Counter() {
      renders++
      return <Theme />
    }
    render(<Counter />)
    const before = renders

    act(() => setInStorage("other", 1))
    expect(renders).toBe(before)
  })

  it("accepts an inline object fallback and objects read from storage without looping", () => {
    setInStorage("prefs", { dense: true })
    render(<Prefs />)
    expect(screen.getByTestId("prefs").textContent).toBe("true")
  })

  it("hydrates a server render without any warning, then shows the stored value", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    setInStorage("theme", "dark")
    const serverHtml = renderToString(<Theme />)
    expect(serverHtml).toContain("light")

    const container = document.createElement("div")
    container.innerHTML = serverHtml
    document.body.appendChild(container)

    await act(async () => {
      hydrateRoot(container, <Theme />)
    })

    expect(container.textContent).toBe("dark")
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    container.remove()
  })
})
