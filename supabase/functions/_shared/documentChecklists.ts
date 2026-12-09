// Document checklists for merchant applications.
//
// Each template is the usual pack an acquirer asks for in that kind of deal.
// Aymen picks one when he creates a request and can add extra items or drop
// optional ones. Keep the wording plain: merchants read it on the upload page
// and in the reminder emails.
//
// Generic requirements only: no merchant or provider data belongs here (this
// repository is public).

export interface ChecklistItem {
  key: string;
  label: string;
  help?: string;
  required: boolean;
}

export interface Checklist {
  key: string;
  name: string;
  items: ChecklistItem[];
}

const ID: ChecklistItem = {
  key: "owner_id",
  label: "Photo ID for each owner with 25% or more",
  help: "Passport or driving licence, both sides, in colour. One file per person is fine.",
  required: true,
};

const BANK: ChecklistItem = {
  key: "bank_statements",
  label: "Business bank statements, last 3 months",
  help: "Full statements as PDFs from the bank, showing the business name.",
  required: true,
};

const PROCESSING_3: ChecklistItem = {
  key: "processing_statements",
  label: "Card processing statements, last 3 months",
  help: "From your current or previous processor. Skip this if you have never taken cards.",
  required: false,
};

const PROCESSING_6: ChecklistItem = {
  key: "processing_statements",
  label: "Card processing statements, last 6 months",
  help: "From your current or previous processor, including any chargeback or refund reports.",
  required: true,
};

export const CHECKLISTS: Checklist[] = [
  {
    key: "us_standard",
    name: "US business, standard risk",
    items: [
      {
        key: "formation",
        label: "Articles of incorporation or organisation",
        help: "The filed document from your state.",
        required: true,
      },
      {
        key: "ein_letter",
        label: "EIN confirmation letter (IRS CP 575 or 147C)",
        required: true,
      },
      ID,
      BANK,
      {
        key: "voided_check",
        label: "Voided check or bank letter",
        help: "Shows the account and routing number the deposits will go to.",
        required: true,
      },
      PROCESSING_3,
    ],
  },
  {
    key: "us_high_risk",
    name: "US business, high risk",
    items: [
      {
        key: "formation",
        label: "Articles of incorporation or organisation",
        help: "The filed document from your state.",
        required: true,
      },
      {
        key: "ein_letter",
        label: "EIN confirmation letter (IRS CP 575 or 147C)",
        required: true,
      },
      ID,
      {
        key: "owner_address",
        label: "Proof of home address for each owner",
        help: "A utility bill or bank statement from the last 3 months.",
        required: true,
      },
      BANK,
      {
        key: "voided_check",
        label: "Voided check or bank letter",
        required: true,
      },
      PROCESSING_6,
      {
        key: "product_docs",
        label: "Product documents",
        help: "Supplier invoices, certificates of analysis or lab reports for what you sell.",
        required: false,
      },
    ],
  },
  {
    key: "uk_eu",
    name: "UK or EU company",
    items: [
      {
        key: "incorporation",
        label: "Certificate of incorporation",
        required: true,
      },
      {
        key: "ownership",
        label: "Shareholder register or ownership chart",
        help: "Shows everyone who owns 25% or more, directly or through other companies.",
        required: true,
      },
      { ...ID, label: "Photo ID for each director and each owner with 25% or more" },
      {
        key: "owner_address",
        label: "Proof of home address for each director and owner",
        help: "A utility bill or bank statement from the last 3 months.",
        required: true,
      },
      BANK,
      PROCESSING_6,
      {
        key: "source_of_funds",
        label: "Source of funds or wealth",
        help: "For example, a statement or contract showing where the money that started the business came from.",
        required: false,
      },
    ],
  },
];

export const checklistByKey = (key: string): Checklist | undefined =>
  CHECKLISTS.find((c) => c.key === key);
