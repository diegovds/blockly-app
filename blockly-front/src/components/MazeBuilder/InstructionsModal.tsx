'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function InstructionsModal({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Como usar o editor</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p><strong className="text-foreground">Clique esquerdo</strong> no canvas: avança o tile (0→caminho→início→fim→0)</p>
          <p><strong className="text-foreground">Clique direito</strong> no canvas: retrocede o tile</p>
          <p><strong className="text-foreground">+</strong>: adiciona novo nível em branco</p>
          <p><strong className="text-foreground">Copiar</strong>: adiciona novo nível copiando o último</p>
          <p><strong className="text-foreground">−</strong>: remove o último nível</p>
          <p>Cada nível precisa ter pelo menos um <strong className="text-foreground">início (verde)</strong> e um <strong className="text-foreground">fim (bandeira)</strong>.</p>
        </div>
        <Button onClick={onClose} className="w-full mt-2">Entendido</Button>
      </DialogContent>
    </Dialog>
  )
}
