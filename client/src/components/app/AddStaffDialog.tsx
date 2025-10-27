
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  siteOds?: string;
}

export function AddStaffDialog({ open, onOpenChange, siteOds }: AddStaffDialogProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    jobTitle: "",
    roleGroup: "",
    employmentType: "",
    fte: "",
    startDate: "",
    notes: "",
  });

  const createStaffMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        siteOds: siteOds || null,
        email: data.email || null,
        phone: data.phone || null,
        jobTitle: data.jobTitle || null,
        employmentType: data.employmentType || null,
        fte: data.fte || null,
        startDate: data.startDate || null,
        notes: data.notes || null,
      };
      return apiRequest('POST', '/api/staff/members', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/staff/members'] });
      toast({ title: "Staff member added successfully" });
      handleClose();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to add staff member", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const handleClose = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      jobTitle: "",
      roleGroup: "",
      employmentType: "",
      fte: "",
      startDate: "",
      notes: "",
    });
    onOpenChange(false);
  };

  const handleSave = () => {
    if (!formData.fullName.trim()) {
      toast({ 
        title: "Name is required", 
        variant: "destructive" 
      });
      return;
    }

    if (!formData.roleGroup) {
      toast({ 
        title: "Role group is required", 
        variant: "destructive" 
      });
      return;
    }

    createStaffMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Staff Member</DialogTitle>
          <DialogDescription>
            Enter the details for the new staff member
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Dr. Sarah Johnson"
                data-testid="input-staff-name"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="sarah.johnson@nhs.net"
                data-testid="input-staff-email"
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="01234 567890"
                data-testid="input-staff-phone"
              />
            </div>

            <div>
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                placeholder="e.g. GP Partner"
                data-testid="input-staff-job-title"
              />
            </div>

            <div>
              <Label htmlFor="roleGroup">Role Group *</Label>
              <Select value={formData.roleGroup} onValueChange={(value) => setFormData({ ...formData, roleGroup: value })}>
                <SelectTrigger id="roleGroup" data-testid="select-role-group">
                  <SelectValue placeholder="Select role group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GP">GP</SelectItem>
                  <SelectItem value="NURSE">Nurse</SelectItem>
                  <SelectItem value="HCA">HCA</SelectItem>
                  <SelectItem value="PHARMACY">Pharmacy</SelectItem>
                  <SelectItem value="AHP">AHP</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="OTHER_CLINICAL">Other Clinical</SelectItem>
                  <SelectItem value="OTHER_NONCLINICAL">Other Non-Clinical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="employmentType">Employment Type</Label>
              <Select value={formData.employmentType} onValueChange={(value) => setFormData({ ...formData, employmentType: value })}>
                <SelectTrigger id="employmentType" data-testid="select-employment-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERMANENT">Permanent</SelectItem>
                  <SelectItem value="FIXED_TERM">Fixed Term</SelectItem>
                  <SelectItem value="LOCUM">Locum</SelectItem>
                  <SelectItem value="APPRENTICE">Apprentice</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="fte">FTE</Label>
              <Input
                id="fte"
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={formData.fte}
                onChange={(e) => setFormData({ ...formData, fte: e.target.value })}
                placeholder="e.g. 0.8"
                data-testid="input-staff-fte"
              />
            </div>

            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                data-testid="input-staff-start-date"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional information"
                data-testid="input-staff-notes"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} data-testid="button-cancel-staff">
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={createStaffMutation.isPending}
            data-testid="button-save-staff"
          >
            {createStaffMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
