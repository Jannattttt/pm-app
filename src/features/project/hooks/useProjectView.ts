import { useSearchParams } from 'react-router'

const VIEW_PARAM = 'view'

export type ProjectView = 'kanban' | 'list'

/** The view is kept in the address, so it survives a reload and can be shared. */
export function useProjectView() {
  const [searchParams] = useSearchParams()
  const view: ProjectView = searchParams.get(VIEW_PARAM) === 'kanban' ? 'kanban' : 'list'

  /** The current page's address in the given view. The list is the default, so it is left out. */
  const linkToView = (target: ProjectView) => {
    const params = new URLSearchParams(searchParams)
    if (target === 'list') params.delete(VIEW_PARAM)
    else params.set(VIEW_PARAM, target)
    return { search: params.toString() }
  }

  return { view, linkToView }
}
