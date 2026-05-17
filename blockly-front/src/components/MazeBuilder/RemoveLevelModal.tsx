'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

type Props = { onClose: () => void; onConfirm: () => void }

export default function RemoveLevelModal({ onClose, onConfirm }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remover nível</DialogTitle>
          <DialogDescription>Tem certeza que deseja remover o último nível? Esta ação não pode ser desfeita.</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant="destructive" onClick={onConfirm}>Remover</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
