import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const MINIMUM_VERSION = [1, 83, 0]
const REMOVED_LAB_ICONS = ['BowlChopsticks', 'Burger', 'CardCredit', 'Football', 'PacManGhost']

const parseVersion = (version) => {
    const match = String(version).match(/(\d+)\.(\d+)\.(\d+)/)
    assert.ok(match, `expected a semantic version, found ${version}`)
    return match.slice(1, 4).map(Number)
}

const isAtLeast = (version, minimum) => {
    const [major, minor, patch] = parseVersion(version)
    const [minMajor, minMinor, minPatch] = minimum
    if (major !== minMajor) return major > minMajor
    if (minor !== minMinor) return minor > minMinor
    return patch >= minPatch
}

test('lucide-react is at least 1.83.0 and App.jsx avoids the removed lab icons', async () => {
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
    const spec = pkg.dependencies?.['lucide-react']

    assert.ok(spec, 'package.json should depend on lucide-react')
    assert.ok(
        isAtLeast(spec, MINIMUM_VERSION),
        `expected lucide-react >= 1.83.0, found ${spec}`,
    )

    const source = await readFile(new URL('./App.jsx', import.meta.url), 'utf8')
    const importStatement = source.match(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]/)
    assert.ok(importStatement, 'App.jsx should import icons from lucide-react')

    const importedIcons = importStatement[1]
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean)

    for (const iconName of REMOVED_LAB_ICONS) {
        assert.ok(
            !importedIcons.includes(iconName),
            `App.jsx must not import the removed lab icon ${iconName}`,
        )
    }
})
