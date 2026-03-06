import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useMonthNotes } from "@/hooks/useNotes";
import { format } from "date-fns";
import { resolveColor } from "@/lib/colors";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NotesArchiveModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NotesArchiveModal = ({ isOpen, onClose }: NotesArchiveModalProps) => {
    const { data: notes = [], isLoading } = useMonthNotes();

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] max-h-[80vh] flex flex-col p-6 bg-card border-border">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-xl font-bold font-serif text-foreground">
                        Notes Archive
                    </DialogTitle>
                    <p className="text-xs text-muted-foreground">
                        All check-in notes for the current month
                    </p>
                </DialogHeader>

                <ScrollArea className="flex-1 pr-4">
                    {isLoading ? (
                        <div className="flex flex-col gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-20 bg-muted/20 animate-pulse rounded-lg" />
                            ))}
                        </div>
                    ) : notes.length === 0 ? (
                        <div className="py-12 text-center">
                            <p className="text-sm text-muted-foreground italic">No notes found for this month.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {notes.map((note) => (
                                <div key={note.id} className="relative pl-4 border-l-2" style={{ borderLeftColor: resolveColor(note.category_color) }}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                            {format(new Date(note.note_date + "T00:00:00"), "EEEE, MMM d")}
                                        </span>
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted/50 text-[9px] font-medium text-foreground">
                                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: resolveColor(note.category_color) }} />
                                            {note.habit_name}
                                        </div>
                                    </div>
                                    <p className="text-sm text-foreground leading-relaxed bg-muted/10 p-3 rounded-lg border border-white/5 shadow-sm">
                                        {note.content}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
};
