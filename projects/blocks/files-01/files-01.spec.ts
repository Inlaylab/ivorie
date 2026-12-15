import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { files, folders } from './data'
import { Files01, meta } from './files-01'

async function render() {
  const fixture = TestBed.createComponent(Files01)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const click = async (node: Element | null | undefined) => {
    ;(node as HTMLElement).click()
    await fixture.whenStable()
  }
  const tiles = () => [...el.querySelectorAll('[data-testid="file"]')]
  const crumbs = () => [...el.querySelectorAll('[data-slot="breadcrumb-item"]')].map((c) => c.textContent!.trim())
  const folder = (name: string) => el.querySelector(`[aria-label="Open folder ${name}"]`)
  const within = (id: string) => files.filter((f) => f.folder === id)
  return { fixture, el, click, tiles, crumbs, folder, within }
}

describe('files-01', () => {
  it('has meta for the registry', () => {
    expect(meta.title).toBe('Files 01')
    expect(meta.category).toBe('files')
  })

  it('starts at the root with its folders and files', async () => {
    const { tiles, crumbs, folder, within } = await render()
    expect(crumbs()).toEqual([folders[0].name])
    expect(tiles().length).toBe(within(folders[0].id).length)
    expect(folder('Agents')).toBeTruthy()
  })

  it('opens folders from the grid and goes back by the breadcrumb', async () => {
    const { el, click, tiles, crumbs, folder, within } = await render()
    await click(folder('Agents'))
    await click(folder('Prompts'))
    expect(crumbs()).toEqual(['Acme', 'Agents', 'Prompts'])
    expect(tiles().length).toBe(within('prompts').length)
    await click(el.querySelector('[data-slot="breadcrumb-item"] button'))
    expect(crumbs()).toEqual(['Acme'])
  })

  it('the tree opens a folder', async () => {
    const { el, click, crumbs } = await render()
    const row = [...el.querySelectorAll('[role="treeitem"] > [data-slot="tree-row"]')].find(
      (r) => r.textContent!.trim() === 'Deploys',
    )
    await click(row)
    expect(crumbs()).toEqual(['Acme', 'Deploys'])
  })

  it('moves the selected files to another folder', async () => {
    const { el, click, tiles, fixture, within } = await render()
    await click(el.querySelector(`[aria-label="Select ${within('root')[0].name}"]`))
    expect(el.querySelector('[data-slot="action-bar-bar"]')!.textContent).toContain('1 selected')
    const select = el.querySelector<HTMLSelectElement>('[data-slot="action-bar-bar"] select')!
    select.value = 'deploys'
    select.dispatchEvent(new Event('change'))
    await fixture.whenStable()
    expect(tiles().length).toBe(within('root').length - 1)
    expect(el.querySelector('[data-slot="action-bar-bar"]')).toBeNull()
    expect(el.querySelector('[role="status"]')!.textContent).toContain('1 file to Deploys')
  })

  it('has no axe violations', async () => {
    const { el, click, within } = await render()
    await click(el.querySelector(`[aria-label="Select ${within('root')[0].name}"]`))
    await expect(el).toHaveNoViolations()
  })
})
