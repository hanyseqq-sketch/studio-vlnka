# UI toolkit

This project uses a copy-and-own component workflow: library components live in this repository and can be adapted to the Studio Vlnka design.

## Included

- **shadcn/ui** — configured in `components.json`; base components are in `src/components/ui/`.
- **Motion Primitives** — `TextEffect` and `Magnetic` are in `src/components/motion-primitives/`.
- **Magic UI** — the animated `Marquee` is in `src/components/ui/marquee.tsx`.
- **React Bits** — the GSAP based `SplitText` is in `src/components/SplitText.tsx` and is loaded as a separate chunk.
- **Lucide** — icons come from the existing `lucide-react` dependency.
- **Sqrap** — design research reference, not a component package. Use its [site and page gallery](https://www.sqrap.com/sites) to study salon, beauty, hero, team, and gallery layouts; do not copy logos or client imagery.

## Add more components

```sh
npx motion-primitives list
npx motion-primitives add <component-name>
npx shadcn@latest add @magicui/<component-name>
npx shadcn@latest add @react-bits/<component-name>-TS-CSS
```

The registry shortcuts are configured in `components.json`. Motion Primitives components are copied into the project and may need moving to `src/components/motion-primitives/` if the CLI writes outside `src/`.
