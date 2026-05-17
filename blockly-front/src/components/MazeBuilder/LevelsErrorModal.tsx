'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

type Props = { indexes: number[]; onClose: () => void; onGoTo: (level: number) => void }

export default function LevelsErrorModal({ indexes, onClose, onGoTo }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Erros nos níveis</DialogTitle>
          <DialogDescription>Os seguintes níveis estão incompletos (falta início e/ou fim):</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {indexes.map((i) => (
            <Button key={i} size="sm" variant="outline" onClick={() => onGoTo(i)}>
              Nível {i}
            </Button>
          ))}
        </div>
        <Button variant="outline" onClick={onClose} className="w-full">Fechar</Button>
      </DialogContent>
    </Dialog>
  )
}
