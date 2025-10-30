export interface PestRequestData {
  id: string
  fullName: string
  designation?: string
  department?: string
  facilitiesToBeTreated: string
  location: string
  services: {
    insectControl?: boolean
    rodentControl?: boolean
    reptileControl?: boolean
    other?: string
  }
  dateRequired: string
  telephone: string
  hodName?: string
  hodSignatureDate?: string
  applicantSignatureDate: string
  isStaff: boolean
}

export interface BusinessCardRequestData {
  id: string
  requestingStaff: string
  rank: string
  department: string
  location: string
  dateTime: string
  corporatePostpaid: string
  personalNumber: string
  landlineNumber: string
  corporateEmail: string
  personalEmail: string
  remarks: string
}

export interface MeetingRequestData {
  id: string
  department: string
  meetingDate: string
  water: boolean
  snack: boolean
  lunch: boolean
  numberOfPeople: number
  status: string
}

export function generatePestControlPDF(data: PestRequestData): string {
  const servicesList = []
  if (data.services.insectControl) {
    servicesList.push("Insect Control (Mosquitoes, Cockroaches, Termites, Ants, Flies Etc)")
  }
  if (data.services.rodentControl) {
    servicesList.push("Rodent Control (Mice/Rats)")
  }
  if (data.services.reptileControl) {
    servicesList.push("Reptile Control (Snakes, Wall Gecko, Lizards)")
  }
  if (data.services.other) {
    servicesList.push(data.services.other)
  }

  const staffSection = data.isStaff
    ? `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px;">1. (a) Full Name</div>
        <div style="flex: 1;">: ${data.fullName}</div>
      </div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px; padding-left: 20px;">(b) Designation</div>
        <div style="flex: 1;">: ${data.designation || ""}</div>
      </div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px; padding-left: 20px;">(c) Department/Subsidiary/Division</div>
        <div style="flex: 1;">: ${data.department || ""}</div>
      </div>
    </div>
    
    <div style="margin-bottom: 20px;">
      <div style="font-weight: bold; margin-bottom: 8px;">2 PREMISES TO BE TREATED</div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px; padding-left: 20px;">(a) Office/Residence</div>
        <div style="flex: 1;">:</div>
      </div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px; padding-left: 20px;">(b) Location</div>
        <div style="flex: 1;">: ${data.location}</div>
      </div>
    </div>
  `
    : `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px;">1. Full Name</div>
        <div style="flex: 1;">: ${data.fullName}</div>
      </div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px;">2. Facilities To Be Treated</div>
        <div style="flex: 1;">: ${data.facilitiesToBeTreated}</div>
      </div>
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 200px;">3. Location</div>
        <div style="flex: 1;">: ${data.location}</div>
      </div>
    </div>
  `

  const approvalSection = data.isStaff
    ? `
    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
      <div style="font-weight: bold; margin-bottom: 15px;">OFFICE USE</div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">RECOMMENDED BY:................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        (Marketing Manager/H.O/Dep/QC/MD/CM)
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">6. NUMBER OF TIMES SERVED..................................</div>
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">7. Approved BY:................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        MD/DMD/DD-HR (QCC)
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">8. ACTION TAKEN BY :................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        QUALITY CONTROL OFFICER
      </div>
    </div>
  `
    : `
    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
      <div style="font-weight: bold; margin-bottom: 15px;">OFFICE USE</div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">RECOMMENDED BY:................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        (Marketing Manager/H.O/Dep/QC/MD/CM)
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">5. Approved BY:................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        (MD/DMD/DD-HR/QCM)
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">ACTION TAKEN BY :................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
        (QUALITY CONTROL OFFICER)
      </div>
    </div>
  `

  const hodSection = data.isStaff
    ? `
      <div style="display: flex; margin-bottom: 8px;">
        <div style="width: 250px; padding-left: 20px;">(c) Name & Signature of Head Of Department :</div>
        <div style="flex: 1;">${data.hodName || "MR ASIEDU MENSAH"}</div>
      </div>
      <div style="display: flex; margin-bottom: 15px;">
        <div style="width: 250px; padding-left: 20px;">Date................................................</div>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1; padding-left: 20px;">(d) ................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px; font-style: italic; padding-left: 20px;">
        (Signature of Exe. Dir/MD/Dir. G.S of COCOBOD or Subsidiary)
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
        <div style="flex: 1;">5. RECOMMENDED BY:................................................</div>
        <div style="width: 200px;">DATE :........................</div>
      </div>
      <div style="text-align: center; margin-bottom: 20px;">Marketing Manager</div>
    `
    : ""

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Pest Control Application - ${data.id}</title>
      <style>
        @page { size: A4; margin: 20mm; }
        body { 
          font-family: Arial, sans-serif; 
          line-height: 1.6; 
          color: #000;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
        }
        .company-name {
          font-weight: bold;
          font-size: 14px;
          margin-bottom: 5px;
        }
        .title {
          font-weight: bold;
          text-decoration: underline;
          margin: 15px 0;
          font-size: 13px;
        }
        .subtitle {
          font-weight: bold;
          margin-bottom: 20px;
          font-size: 12px;
        }
        .section {
          margin-bottom: 20px;
        }
        .footer {
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          display: flex;
          justify-content: space-between;
          font-size: 10px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">
          <svg width="80" height="80" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#000" stroke-width="2"/>
            <path d="M50 20 L40 50 L50 80 L60 50 Z" fill="#8B4513"/>
          </svg>
        </div>
        <div class="company-name">QUALITY CONTROL COMPANY LIMITED</div>
        <div>COCOBOD</div>
        <div>ACCRA</div>
        <div class="title">APPLICATION FOR PEST CONTROL SERVICES</div>
        <div class="subtitle">(${data.isStaff ? "COCOBOD STAFF" : "NON-STAFF"})</div>
      </div>

      ${staffSection}

      <div style="margin-bottom: 20px;">
        <div style="font-weight: bold; margin-bottom: 8px;">${data.isStaff ? "3" : "3"} TYPE OF SERVICE REQUIRED</div>
        ${servicesList
          .map(
            (service, index) => `
          <div style="display: flex; margin-bottom: 5px; padding-left: 20px;">
            <div style="width: 30px;">${["I.", "II.", "III.", "IV."][index]}</div>
            <div style="flex: 1;">${service}</div>
          </div>
        `,
          )
          .join("")}
      </div>

      <div style="margin-bottom: 20px;">
        <div style="font-weight: bold; margin-bottom: 8px;">${data.isStaff ? "4" : "4"} (a) DATE AND TIME SERVICE REQUIRED</div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; padding-left: 20px;">
          <div>(b) Signature of Applicant....................................</div>
          <div>DATE : ${data.applicantSignatureDate}</div>
        </div>
        <div style="padding-left: 40px; margin-bottom: 8px;">Telephone number : ${data.telephone}</div>
        ${hodSection}
      </div>

      ${approvalSection}

      <div class="footer">
        <div>${data.isStaff ? "Staff" : "Non-Staff"}: Pests / Marketing Office : ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} / ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}</div>
        <div>BY ISD</div>
      </div>
      
      <div style="text-align: center; margin-top: 20px; font-size: 10px;">
        SN : QCC/H.O/MKT/NS/OPT/SS-PT015-894-185
      </div>
    </body>
    </html>
  `
}

export function generateBusinessCardPDF(data: BusinessCardRequestData): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Business Card Request - ${data.id}</title>
      <style>
        @page { size: A4; margin: 20mm; }
        body { 
          font-family: Arial, sans-serif; 
          line-height: 1.6; 
          color: #000;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
        }
        .company-name {
          font-weight: bold;
          font-size: 14px;
          margin-bottom: 5px;
        }
        .title {
          font-weight: bold;
          text-decoration: underline;
          margin: 15px 0;
          font-size: 13px;
        }
        .subtitle {
          font-weight: bold;
          margin-bottom: 20px;
          font-size: 12px;
        }
        .field {
          display: flex;
          margin-bottom: 12px;
        }
        .field-label {
          width: 300px;
          font-weight: bold;
        }
        .field-value {
          flex: 1;
        }
        .footer {
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          display: flex;
          justify-content: space-between;
          font-size: 10px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">
          <svg width="80" height="80" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#000" stroke-width="2"/>
            <path d="M50 20 L40 50 L50 80 L60 50 Z" fill="#8B4513"/>
          </svg>
        </div>
        <div class="company-name">QUALITY CONTROL COMPANY LIMITED</div>
        <div class="title">MARKETING/PUBLIC RELATIONS DEPARTMENT</div>
        <div class="subtitle">(COMPLIMENTARY/BUSINESS CARD REQUEST FORM)</div>
      </div>

      <div class="field">
        <div class="field-label">NAME OF REQUESTING STAFF</div>
        <div class="field-value">: ${data.requestingStaff}</div>
      </div>
      
      <div class="field">
        <div class="field-label">RANK OF REQUESTING STAFF</div>
        <div class="field-value">: ${data.rank}</div>
      </div>
      
      <div class="field">
        <div class="field-label">DEPARTMENT OF REQUESTING STAFF</div>
        <div class="field-value">: ${data.department}</div>
      </div>
      
      <div class="field">
        <div class="field-label">LOCATION OF REQUESTING STAFF</div>
        <div class="field-value">: ${data.location}</div>
      </div>
      
      <div class="field">
        <div class="field-label">DATE AND TIME OF REQUEST</div>
        <div class="field-value">: ${data.dateTime}</div>
      </div>

      <div style="margin: 30px 0;">
        <div class="field">
          <div class="field-label">CORPORATE POSTPAID NUMBER</div>
          <div class="field-value">: ${data.corporatePostpaid}</div>
        </div>
        
        <div class="field">
          <div class="field-label">PERSONAL NUMBER(S)</div>
          <div class="field-value">: ${data.personalNumber}</div>
        </div>
        
        <div class="field">
          <div class="field-label">LAND LINES NUMBER(S)</div>
          <div class="field-value">: ${data.landlineNumber}</div>
        </div>
      </div>

      <div style="margin: 30px 0;">
        <div class="field">
          <div class="field-label">CORPORATE EMAIL</div>
          <div class="field-value">${data.corporateEmail}</div>
        </div>
        
        <div class="field">
          <div class="field-label">PERSONAL EMAIL</div>
          <div class="field-value">${data.personalEmail}</div>
        </div>
      </div>

      <div style="margin: 30px 0;">
        <div style="font-weight: bold; margin-bottom: 10px;">REMARKS FROM USER : ${data.remarks}</div>
      </div>

      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd;">
        <div style="font-weight: bold; margin-bottom: 20px;">OFFICE USE</div>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
          <div style="flex: 1;">Recommended By :................................................</div>
          <div style="width: 200px;">DATE :........................</div>
        </div>
        <div style="text-align: center; margin-bottom: 30px; font-style: italic;">
          (Marketing Manager)
        </div>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
          <div style="flex: 1;">Approved By :................................................</div>
          <div style="width: 200px;">DATE :........................</div>
        </div>
        <div style="text-align: center; margin-bottom: 20px; font-style: italic;">
          MD/DMD (OPS)
        </div>
      </div>

      <div class="footer">
        <div>Cards / Marketing Office : ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} / ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}</div>
        <div>BY ISD</div>
      </div>
    </body>
    </html>
  `
}

export function openPDFInNewWindow(htmlContent: string, options?: { autoPrint?: boolean }) {
  const printWindow = window.open("", "_blank")
  if (!printWindow) {
    return
  }

  printWindow.document.write(htmlContent)
  printWindow.document.close()
  printWindow.focus()

  if (options?.autoPrint ?? true) {
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }
}
