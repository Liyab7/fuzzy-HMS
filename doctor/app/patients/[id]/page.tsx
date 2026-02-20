"use client"

import { useParams, useRouter } from "next/navigation"
import { PatientDetails } from "@/components/patients/patient-details"

export default function PatientDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string | undefined

  if (!id) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8FAFC] items-center justify-center text-muted-foreground">
        Invalid patient ID
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <div className="p-8 max-w-[1400px] mx-auto w-full">
        <PatientDetails
          patient={{ _id: id }}
          onBack={() => router.push("/patients")}
        />
      </div>
    </div>
  )
}
