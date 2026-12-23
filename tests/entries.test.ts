import { bundledLanguagesInfo } from 'shiki/langs'
import { bundledThemesInfo } from 'shiki/themes'
import { describe, expect, it } from 'vitest'
import {
  granularEntries,
  languageEntries,
  moduleEntries,
  themeEntries,
  toGlobalIdentifier,
  umdEntries,
} from '../build/entries'
import pkg from '../package.json' with { type: 'json' }

describe('generated entries', () => {
  it('should include every public module', () => {
    const modules = Object.values(pkg.exports)
      .filter(entry => typeof entry === 'object')
      .map(entry => entry.default)
      .filter(path => !path.includes('*'))

    expect(
      moduleEntries.map(entry => `./dist/${entry.name}.js`).toSorted(),
    ).toEqual(modules.toSorted())
  })

  it('should include every canonical language and theme', () => {
    expect(languageEntries.map(entry => entry.id)).toEqual(
      bundledLanguagesInfo.map(language => language.id),
    )
    expect(themeEntries.map(entry => entry.id)).toEqual(
      bundledThemesInfo.map(theme => theme.id),
    )
    expect(granularEntries).toEqual([...languageEntries, ...themeEntries])
    expect(umdEntries).toEqual([...moduleEntries, ...granularEntries])
  })

  it('should generate stable global identifiers', () => {
    expect(toGlobalIdentifier('CSS')).toBe('CSS')
    expect(toGlobalIdentifier('HTML')).toBe('HTML')
    expect(toGlobalIdentifier('GitHub Light')).toBe('GitHubLight')
    expect(toGlobalIdentifier('C++')).toBe('Cpp')
    expect(toGlobalIdentifier('C#')).toBe('CSharp')
    expect(toGlobalIdentifier('F#')).toBe('FSharp')
    expect(toGlobalIdentifier('Catppuccin Frappé')).toBe('CatppuccinFrappe')
  })

  it('should expose the documented granular globals', () => {
    expect(languageEntries.find(entry => entry.id === 'css')?.globalName).toBe(
      'ShikiLangCSS',
    )
    expect(languageEntries.find(entry => entry.id === 'html')?.globalName).toBe(
      'ShikiLangHTML',
    )
    expect(
      themeEntries.find(entry => entry.id === 'github-light')?.globalName,
    ).toBe('ShikiThemeGitHubLight')
    expect(
      themeEntries.find(entry => entry.id === 'vitesse-light')?.globalName,
    ).toBe('ShikiThemeVitesseLight')
  })

  it('should keep every granular global unique', () => {
    const globalNames = granularEntries.map(entry => entry.globalName)

    expect(new Set(globalNames).size).toBe(globalNames.length)
  })
})
