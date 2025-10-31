import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Package, MapPin, Clock, CheckCircle2, Heart, Upload, Camera } from "lucide-react";
import { toast } from "sonner";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Task {
  id: string;
  donation_id: string;
  volunteer_id: string | null;
  status: string;
  distance_km: number;
  estimated_time_minutes: number;
  donations: {
    item_description: string;
    quantity: number;
    unit: string;
    pickup_address: string;
    pickup_city: string;
  };
}

const VolunteerTasks = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [completionPhoto, setCompletionPhoto] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchTasks();
  }, [user]);

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("volunteer_tasks")
        .select(`
          *,
          donations(item_description, quantity, unit, pickup_address, pickup_city)
        `)
        .or(`volunteer_id.eq.${user.id},status.eq.available`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Add fake volunteer tasks for testing
      const fakeTasks: Task[] = [
        {
          id: 'fake-task-1',
          donation_id: 'fake-donation-1',
          volunteer_id: null,
          status: 'available',
          distance_km: 2.5,
          estimated_time_minutes: 15,
          donations: {
            item_description: 'Fresh Vegetables (Tomatoes, Potatoes, Onions)',
            quantity: 10,
            unit: 'kg',
            pickup_address: '123 MG Road, Bandra West',
            pickup_city: 'Mumbai'
          }
        },
        {
          id: 'fake-task-2',
          donation_id: 'fake-donation-2',
          volunteer_id: null,
          status: 'available',
          distance_km: 4.2,
          estimated_time_minutes: 25,
          donations: {
            item_description: 'Cooked Rice Meals',
            quantity: 50,
            unit: 'plates',
            pickup_address: '456 SV Road, Andheri East',
            pickup_city: 'Mumbai'
          }
        },
        {
          id: 'fake-task-3',
          donation_id: 'fake-donation-3',
          volunteer_id: null,
          status: 'available',
          distance_km: 1.8,
          estimated_time_minutes: 10,
          donations: {
            item_description: 'Bread Loaves and Buns',
            quantity: 20,
            unit: 'packs',
            pickup_address: '789 Linking Road, Khar',
            pickup_city: 'Mumbai'
          }
        },
        {
          id: 'fake-task-4',
          donation_id: 'fake-donation-4',
          volunteer_id: user.id,
          status: 'accepted',
          distance_km: 3.1,
          estimated_time_minutes: 20,
          donations: {
            item_description: 'Packaged Snacks and Biscuits',
            quantity: 15,
            unit: 'boxes',
            pickup_address: '321 Hill Road, Bandra',
            pickup_city: 'Mumbai'
          }
        },
        {
          id: 'fake-task-5',
          donation_id: 'fake-donation-5',
          volunteer_id: 'other-user',
          status: 'completed',
          distance_km: 5.6,
          estimated_time_minutes: 30,
          donations: {
            item_description: 'Fresh Fruits (Apples, Bananas, Oranges)',
            quantity: 12,
            unit: 'kg',
            pickup_address: '654 Station Road, Dadar',
            pickup_city: 'Mumbai'
          }
        }
      ];
      
      const allTasks = [...fakeTasks, ...(data || [])];
      setTasks(allTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const acceptTask = async (taskId: string) => {
    try {
      // Handle fake tasks locally (no backend row exists)
      if (taskId.startsWith('fake-')) {
        setTasks((prev) => prev.map(t => t.id === taskId ? { ...t, status: 'accepted', volunteer_id: user?.id || null } : t));
        toast.success("Task accepted!");
        return;
      }
      const { error } = await supabase
        .from("volunteer_tasks")
        .update({ 
          volunteer_id: user?.id,
          status: 'accepted',
          accepted_at: new Date().toISOString()
        })
        .eq('id', taskId);

      if (error) throw error;
      toast.success("Task accepted!");
      fetchTasks();
    } catch (error) {
      console.error("Error accepting task:", error);
      toast.error("Failed to accept task");
    }
  };

  const openCompletionDialog = (task: Task) => {
    setSelectedTask(task);
    setCompletionDialogOpen(true);
    setCompletionPhoto(null);
    setCompletionNotes('');
    setRecipientName('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCompletionPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const completeTask = async () => {
    if (!selectedTask || !completionPhoto) {
      toast.error('Please upload a photo as proof');
      return;
    }

    if (!recipientName.trim()) {
      toast.error('Please enter recipient name');
      return;
    }

    setSubmitting(true);
    try {
      // Handle fake tasks locally (no backend row exists)
      if (selectedTask.id.startsWith('fake-')) {
        setTasks((prev) => prev.map(t => t.id === selectedTask.id ? {
          ...t,
          status: 'completed',
          // @ts-ignore - extend with proof for local demo
          completion_proof: {
            photo: completionPhoto,
            notes: completionNotes,
            recipient_name: recipientName,
            submitted_at: new Date().toISOString()
          }
        } : t));
        toast.success("Task completed successfully! 🎉");
        setCompletionDialogOpen(false);
        return;
      }

      // In a real app, you'd upload the photo to storage first
      // For now, we'll just store the base64 in the completion_proof field
      const { error } = await supabase
        .from("volunteer_tasks")
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString(),
          completion_proof: {
            photo: completionPhoto,
            notes: completionNotes,
            recipient_name: recipientName,
            submitted_at: new Date().toISOString()
          }
        })
        .eq('id', selectedTask.id);

      if (error) throw error;
      
      toast.success("Task completed successfully! 🎉");
      setCompletionDialogOpen(false);
      fetchTasks();
    } catch (error) {
      console.error("Error completing task:", error);
      toast.error("Failed to complete task");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset className="flex-1">
          <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-semibold">Volunteer Tasks</span>
            </div>
          </header>
          <main className="flex-1 p-8">
            <div className="space-y-8">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  Volunteer <span className="bg-gradient-primary bg-clip-text text-transparent">Tasks</span>
                </h1>
                <p className="text-muted-foreground text-lg">
                  Accept and complete delivery tasks to help your community
                </p>
              </div>

              {tasks.length === 0 ? (
                <Card className="p-12 text-center">
                  <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No tasks available</h3>
                  <p className="text-muted-foreground">
                    Check back later for new delivery opportunities
                  </p>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {tasks.map((task) => (
                    <Card key={task.id} className="p-6 hover:shadow-medium transition-all duration-300">
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-xl font-semibold mb-2">
                                {task.donations.item_description}
                              </h3>
                              <Badge variant="secondary">
                                {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-primary">
                                {task.donations.quantity} {task.donations.unit}
                              </div>
                            </div>
                          </div>

                          <div className="grid gap-3">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span className="text-sm">
                                {task.donations.pickup_address}, {task.donations.pickup_city}
                              </span>
                            </div>
                            {task.distance_km && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Package className="w-4 h-4" />
                                <span className="text-sm">
                                  {task.distance_km.toFixed(1)} km away
                                </span>
                              </div>
                            )}
                            {task.estimated_time_minutes && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm">
                                  Estimated {task.estimated_time_minutes} mins
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 md:w-48">
                          {task.status === 'available' && (
                            <Button 
                              onClick={() => acceptTask(task.id)}
                              className="w-full"
                            >
                              Accept Task
                            </Button>
                          )}
                          {task.status === 'accepted' && task.volunteer_id === user?.id && (
                            <Button 
                              onClick={() => openCompletionDialog(task)}
                              className="w-full gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Mark Complete
                            </Button>
                          )}
                          {task.status === 'completed' && (
                            <Badge variant="default" className="w-full justify-center py-2">
                              Completed
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </main>
        </SidebarInset>
      </div>

      {/* Completion Dialog */}
      <Dialog open={completionDialogOpen} onOpenChange={setCompletionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Task</DialogTitle>
            <DialogDescription>
              Upload proof of delivery and provide completion details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Photo Upload */}
            <div className="space-y-2">
              <Label htmlFor="photo">Delivery Photo *</Label>
              <div className="flex flex-col gap-2">
                {completionPhoto ? (
                  <div className="relative">
                    <img 
                      src={completionPhoto} 
                      alt="Proof" 
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => setCompletionPhoto(null)}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Camera className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
                    </div>
                    <Input
                      id="photo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Recipient Name */}
            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Name *</Label>
              <Input
                id="recipient"
                placeholder="Name of person/organization who received"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>

            {/* Completion Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any additional details about the delivery..."
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                rows={3}
              />
            </div>

            {/* Submit Button */}
            <Button 
              onClick={completeTask} 
              disabled={!completionPhoto || !recipientName.trim() || submitting}
              className="w-full gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Submit Completion
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
};

export default VolunteerTasks;
