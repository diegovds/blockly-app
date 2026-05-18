import { HomeClient } from './_components/HomeClient'

export const metadata = {
  title: 'My Blockly Maze',
  description:
    'Crie, resolva e compartilhe jogos de labirinto com programacao visual.',
}

export default async function Home() {
  return <HomeClient />
}
