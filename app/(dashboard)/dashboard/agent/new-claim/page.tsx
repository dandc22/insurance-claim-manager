"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { FieldGroup, FieldLabel } from "@/components/ui/field"
import { trpc } from "@/lib/trpc/client"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"

export default function NewClaimPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    policyNumber: "",
    policyholderName: "",
    policyholderEmail: "",
    claimType: "",
    description: "",
    incidentDate: "",
    amountClaimed: "",
    priority: "medium",
  })

  const createClaimMutation = trpc.claims.create.useMutation({
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: `Claim ${data.claimNumber} has been submitted for review.`,
      })
      router.push("/dashboard/agent")
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create claim. Please try again.",
        variant: "destructive",
      })
      setIsSubmitting(false)
    },
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.policyNumber.trim()) {
      toast({
        title: "Validation Error",
        description: "Policy number is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.policyholderName.trim()) {
      toast({
        title: "Validation Error",
        description: "Policyholder name is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.policyholderEmail.trim()) {
      toast({
        title: "Validation Error",
        description: "Policyholder email is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.claimType) {
      toast({
        title: "Validation Error",
        description: "Claim type is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.description.trim()) {
      toast({
        title: "Validation Error",
        description: "Claim description is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.incidentDate) {
      toast({
        title: "Validation Error",
        description: "Incident date is required.",
        variant: "destructive",
      })
      return
    }
    if (!formData.amountClaimed || parseFloat(formData.amountClaimed) <= 0) {
      toast({
        title: "Validation Error",
        description: "Amount claimed must be greater than 0.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    createClaimMutation.mutate({
      policyNumber: formData.policyNumber,
      policyholderName: formData.policyholderName,
      policyholderEmail: formData.policyholderEmail,
      claimType: formData.claimType as "auto" | "property" | "health" | "life" | "liability",
      description: formData.description,
      incidentDate: formData.incidentDate,
      amountClaimed: parseFloat(formData.amountClaimed),
      priority: formData.priority as "low" | "medium" | "high" | "urgent",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/agent">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Submit New Claim</h1>
          <p className="text-muted-foreground">
            Fill out the form below to submit a new insurance claim for review
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Claim Information</CardTitle>
          <CardDescription>
            Provide details about the insurance claim being submitted
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Policy Information Section */}
            <div className="space-y-4">
              <h3 className="font-semibold">Policy Information</h3>
              <FieldGroup>
                <FieldLabel htmlFor="policyNumber">Policy Number *</FieldLabel>
                <Input
                  id="policyNumber"
                  name="policyNumber"
                  placeholder="e.g., POL-2024-001234"
                  value={formData.policyNumber}
                  onChange={handleInputChange}
                  required
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="policyholderName">Policyholder Name *</FieldLabel>
                <Input
                  id="policyholderName"
                  name="policyholderName"
                  placeholder="Full name of the policyholder"
                  value={formData.policyholderName}
                  onChange={handleInputChange}
                  required
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="policyholderEmail">Policyholder Email *</FieldLabel>
                <Input
                  id="policyholderEmail"
                  name="policyholderEmail"
                  type="email"
                  placeholder="policyholder@example.com"
                  value={formData.policyholderEmail}
                  onChange={handleInputChange}
                  required
                />
              </FieldGroup>
            </div>

            {/* Claim Details Section */}
            <div className="space-y-4">
              <h3 className="font-semibold">Claim Details</h3>
              <FieldGroup>
                <FieldLabel htmlFor="claimType">Claim Type *</FieldLabel>
                <Select value={formData.claimType} onValueChange={(value) => handleSelectChange("claimType", value)}>
                  <SelectTrigger id="claimType">
                    <SelectValue placeholder="Select a claim type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectItem value="property">Property</SelectItem>
                    <SelectItem value="health">Health</SelectItem>
                    <SelectItem value="life">Life</SelectItem>
                    <SelectItem value="liability">Liability</SelectItem>
                  </SelectContent>
                </Select>
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="description">Claim Description *</FieldLabel>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Provide a detailed description of the claim, including what happened and any relevant circumstances..."
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  required
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="incidentDate">Incident Date *</FieldLabel>
                <Input
                  id="incidentDate"
                  name="incidentDate"
                  type="date"
                  value={formData.incidentDate}
                  onChange={handleInputChange}
                  required
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="amountClaimed">Amount Claimed ($) *</FieldLabel>
                <Input
                  id="amountClaimed"
                  name="amountClaimed"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.amountClaimed}
                  onChange={handleInputChange}
                  required
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="priority">Priority</FieldLabel>
                <Select value={formData.priority} onValueChange={(value) => handleSelectChange("priority", value)}>
                  <SelectTrigger id="priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </FieldGroup>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/agent")}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                {isSubmitting ? "Submitting..." : "Submit Claim"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
