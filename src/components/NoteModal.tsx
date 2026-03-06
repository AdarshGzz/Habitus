import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useNote, useSaveNote } from "@/hooks/useNotes";
import { format } from "date-fns";

interface NoteModalProps {
    habitId: number;
    habitName: string;
    date: string; // "YYYY-MM-DD"
    onClose: () => void;
}

const NoteModal = ({ habitId, habitName, date, onClose }: NoteModalProps) => {
    const { data: existingNote, isLoading } = useNote(habitId, date);
    const saveMutation = useSaveNote();
    const [content, setContent] = useState("");

    useEffect(() => {
        if (existingNote) {
            setContent(existingNote.content);
        }
    }, [existingNote]);

    const handleSave = async () => {
        await saveMutation.mutateAsync({ habitId, date, content });
        onClose();
    };

    const displayDate = format(new Date(date + "T00:00:00"), "MMM d, yyyy");

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle className="text-sm">
                        📝 Note — {displayDate}
                    </DialogTitle>
                    <p className="text-xs text-muted-foreground truncate">{habitName}</p>
                </DialogHeader>

                {isLoading ? (
                    <p className="text-xs text-muted-foreground py-4 text-center animate-pulse">
                        Loading…
                    </p>
                ) : (
                    <Textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Add a note for this day… (e.g. 'Gym was closed, did home workout')"
                        className="min-h-[120px] text-sm resize-none"
                        autoFocus
                    />
                )}

                <DialogFooter className="gap-2">
                    <Button variant="outline" size="sm" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSave}
                        disabled={saveMutation.isPending || isLoading}
                    >
                        {saveMutation.isPending ? "Saving…" : "Save Note"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default NoteModal;
