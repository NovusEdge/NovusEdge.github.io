import type { ReactNode } from 'react'

const RULES = 'https://www.xbox.com/en-US/developers/rules'

const link = (href: string, text: string) => (
  <a href={href} target="_blank" rel="noreferrer">
    {text}
  </a>
)

const CREDITS: { title: string; items: ReactNode[] }[] = [
  {
    title: 'Chapter images',
    items: [
      'The Legend of Zelda: Tears of the Kingdom © Nintendo.',
      'Hollow Knight © Team Cherry.',
      'Celeste © Maddy Makes Games.',
      'Ori and the Will of the Wisps © Microsoft Corporation.',
      'The rest are from my Godot runs.',
    ],
  },
  {
    title: 'Clips and images in the figures',
    items: [
      <>Link in the reveal at the top of chapter 5: The Legend of Zelda © Nintendo.</>,
      <>Coyote time and corner correction GIFs: Maddy Thorson, {link('https://maddymakesgames.com/articles/celeste_and_forgiveness/', 'Celeste & Forgiveness')}. Celeste © Maddy Makes Games.</>,
      <>Ultrahand: Nintendo of America, {link('https://www.youtube.com/watch?v=a6qna-ZCbxA', 'Tears of the Kingdom: Mr. Aonuma Gameplay Demonstration')}, March 2023. © Nintendo.</>,
      <>Ginso Tree escape in Ori and the Blind Forest: footage by 4K no HUD Gameplay, {link('https://www.youtube.com/watch?v=DV96djbLi3M', 'YouTube')}.</>,
      <>Mantis Village fireball skip: footage by Blair5414, {link('https://www.youtube.com/watch?v=a0Cz_yEwroI', 'YouTube')}. Hollow Knight © Team Cherry.</>,
      <>TPS Demo level in the Godot editor: screenshot from the {link('https://docs.godotengine.org/en/stable/getting_started/introduction/first_look_at_the_editor.html', 'Godot docs')} by Juan Linietsky, Ariel Manzur and the Godot community, {link('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0')}, resized. {link('https://github.com/godotengine/tps-demo', 'TPS Demo')} assets by Juan Linietsky and Fernando Miguel Calabró, CC BY 3.0.</>,
      <>Stealth level and platformer models: Kay Lousberg, {link('https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0', 'KayKit: Dungeon Remastered')}, {link('https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0', 'KayKit: Adventurers')} and {link('https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0', 'KayKit: Medieval Hexagon')}, CC0.</>,
      <>Chemistry engine clips and quotes: Hidemaro Fujibayashi, Satoru Takizawa and Takuhiro Dohta, {link('https://www.youtube.com/watch?v=QyMsF31NdNc', 'Breaking Conventions with The Legend of Zelda: Breath of the Wild')}, GDC 2017. © Nintendo.</>,
    ],
  },
  {
    title: 'Microsoft',
    items: [
      <>Ori and the Blind Forest and Ori and the Will of the Wisps © Microsoft Corporation. Used under Microsoft's {link(RULES, 'Game Content Usage Rules')}; not endorsed by or affiliated with Microsoft.</>,
    ],
  },
]

// Closed by default and at the very end of the last chapter, so it never sits between the reader and the text.
export function SpatialCredits() {
  return (
    <details className="spp-credits">
      <summary>Credits</summary>
      {CREDITS.map((group) => (
        <section key={group.title}>
          <h3>{group.title}</h3>
          <ul>
            {group.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  )
}
