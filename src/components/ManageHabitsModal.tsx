import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import {
    useHabits,
    useCategories,
    useAddHabit,
    useUpdateHabit,
    useDeleteHabit,
} from "@/hooks/useHabits";
import type { Habit } from "@/lib/api";

export function ManageHabitsModal({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data: habits = [] } = useHabits();
    const { data: categories = [] } = useCategories();

    const addMutation = useAddHabit();
    const updateMutation = useUpdateHabit();
    const deleteMutation = useDeleteHabit();

    // Add form state
    const [newName, setNewName] = useState("");
    const [newCategoryId, setNewCategoryId] = useState<string>("");

    // Edit state
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");
    const [editCategoryId, setEditCategoryId] = useState<string>("");

    // Reset add form when modal opens
    useEffect(() => {
        if (isOpen) {
            setNewName("");
            if (categories.length > 0) {
                setNewCategoryId(categories[0].id.toString());
            }
        }
    }, [isOpen, categories]);

    const handleAdd = async () => {
        if (!newName.trim() || !newCategoryId) return;
        await addMutation.mutateAsync({
            name: newName.trim(),
            category_id: parseInt(newCategoryId),
        });
        setNewName("");
    };

    const startEdit = (h: Habit) => {
        setEditingId(h.id);
        setEditName(h.name);
        setEditCategoryId(h.category_id.toString());
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditName("");
        setEditCategoryId("");
    };

    const saveEdit = async (id: number) => {
        if (!editName.trim() || !editCategoryId) return;
        await updateMutation.mutateAsync({
            id,
            name: editName.trim(),
            category_id: parseInt(editCategoryId),
        });
        setEditingId(null);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col p-5 bg-card border-border">
                <DialogHeader className="mb-2">
                    <DialogTitle className="text-xl font-bold font-serif text-foreground">
                        Manage Habits
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                    {/* Add New Habit Section */}
                    <div className="bg-muted/30 p-4 rounded-xl border border-border space-y-3">
                        <h4 className="text-sm font-semibold text-foreground">Add New Habit</h4>
                        <div className="flex flex-col gap-2">
                            <Input
                                placeholder="E.g., Drink water, Read 10 pages..."
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="bg-card text-sm h-9"
                            />
                            <div className="flex items-center gap-2">
                                <Select value={newCategoryId} onValueChange={setNewCategoryId}>
                                    <SelectTrigger className="bg-card h-9 flex-1 text-sm">
                                        <SelectValue placeholder="Select Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((c) => (
                                            <SelectItem key={c.id} value={c.id.toString()}>
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-sm ${c.color}`} />
                                                    {c.name}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAdd}
                                    disabled={!newName.trim() || !newCategoryId || addMutation.isPending}
                                    size="sm"
                                    className="h-9 shrink-0 gap-1"
                                >
                                    <Plus className="w-4 h-4" /> Add
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Existing Habits List */}
                    <div>
                        <h4 className="text-sm font-semibold text-foreground mb-3 px-1">
                            Your Habits ({habits.length})
                        </h4>
                        <div className="space-y-2">
                            {habits.length === 0 && (
                                <p className="text-sm text-muted-foreground italic px-1">
                                    No habits found. Add one above!
                                </p>
                            )}
                            {habits.map((habit) => {
                                const isEditing = editingId === habit.id;

                                return (
                                    <div
                                        key={habit.id}
                                        className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/50 hover:bg-muted/20 transition-colors group"
                                    >
                                        {isEditing ? (
                                            <div className="flex-1 flex flex-col sm:flex-row gap-2 pr-2">
                                                <Input
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    className="h-8 text-sm flex-1"
                                                    autoFocus
                                                />
                                                <Select value={editCategoryId} onValueChange={setEditCategoryId}>
                                                    <SelectTrigger className="h-8 w-[140px] text-xs">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {categories.map((c) => (
                                                            <SelectItem key={c.id} value={c.id.toString()}>
                                                                {c.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        ) : (
                                            <div className="flex-1 min-w-0 pr-4">
                                                <p className="text-sm font-medium text-foreground truncate">
                                                    {habit.name}
                                                </p>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <div
                                                        className={`w-1.5 h-1.5 rounded-sm ${habit.category_color}`}
                                                    />
                                                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground truncate">
                                                        {habit.category_name}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-1 shrink-0">
                                            {isEditing ? (
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
                                                        onClick={() => saveEdit(habit.id)}
                                                        disabled={updateMutation.isPending}
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground"
                                                        onClick={cancelEdit}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                                                        onClick={() => startEdit(habit)}
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                disabled={deleteMutation.isPending}
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent className="sm:max-w-[425px]">
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Delete habit?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    Are you sure you want to delete this habit? This action cannot be undone and will hide all associated progress from your history.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                <AlertDialogAction
                                                                    onClick={() => deleteMutation.mutateAsync(habit.id)}
                                                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                                >
                                                                    Delete
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
