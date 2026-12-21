import { executeCommand, getPlatform, type Platform } from '@lvce-editor/api'
import { openWebPage } from '../OpenWebPage/OpenWebPage.ts'

const getPlatformOrWeb = async (): Promise<Platform> => {
  try {
    return await getPlatform()
  } catch {
    // An unknown platform opens the page like the web does.
    return 'web'
  }
}

const openInBrowser = async (url: string): Promise<void> => {
  await openWebPage(url, await getPlatformOrWeb(), executeCommand)
}

/**
Opens the web pages of the Claude view, such as the help documentation and the
links in answers. Mock data replaces it, see useMockWebPageOpener, so that
tests see the pages instead of opening the browser.
*/
export const webPageOpener: { open: (url: string) => Promise<void> } = {
  open: openInBrowser,
}

const openedWebPages: string[] = []

/**
Records the pages that the view opens instead of opening them. With an error,
opening a page fails with it, like a browser that cannot start.
*/
export const useMockWebPageOpener = (error: string | undefined): void => {
  openedWebPages.length = 0
  webPageOpener.open = async (url: string): Promise<void> => {
    openedWebPages.push(url)
    if (error) {
      throw new Error(error)
    }
  }
}

/**
The pages that the view opened since the mock data was set.
*/
export const getOpenedWebPages = (): readonly string[] => [...openedWebPages]
