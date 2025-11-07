"use client";

import { useState } from "react";

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
  onAgree?: () => void;
}

export default function TermsAndPolicies({ isOpen, onClose, onAgree }: Props) {
  const [checked, setChecked] = useState(false);

  const content = (
    <div className="text-gray-400 text-sm mt-6 leading-relaxed">
      <h3 className="font-semibold text-white text-base mb-3">Terms & Policies</h3>

      <ul className="list-disc pl-5 space-y-2">
        <li>
          <span className="text-white font-medium">Genuine Complaints Only:</span>
          Submitting false, misleading, or fabricated complaints is strictly prohibited.
          Users found submitting fake or repetitive complaints may face account suspension or other disciplinary action.
        </li>

        <li>
          <span className="text-white font-medium">Respectful Communication:</span>
          All complaint descriptions must remain respectful and professional.
          Offensive or abusive language will not be tolerated.
        </li>

        <li>
          <span className="text-white font-medium">Confidentiality:</span>
          Complaint details are handled with full confidentiality.
          Information will only be shared with authorized personnel for resolution purposes.
        </li>

        <li>
          <span className="text-white font-medium">Investigation Process:</span>
          Every complaint submitted is subject to verification.
          Users may be contacted for additional details or evidence to support their claim.
        </li>

        <li>
          <span className="text-white font-medium">Policy Compliance:</span>
          Complaints that violate company, university, or platform policies
          will be dismissed without further review.
        </li>

        <li>
          <span className="text-white font-medium">Resolution Timeline:</span>
          While most complaints are reviewed promptly, resolution times may vary
          depending on complexity and verification requirements.
        </li>

        <li>
          <span className="text-white font-medium">Data Protection:</span>
          Your personal data is collected only for identification and follow-up.
          It will not be shared with third parties without your consent.
        </li>

        <li>
          <span className="text-white font-medium">Policy Updates:</span>
          These terms may be updated periodically. Users are encouraged
          to review them regularly to stay informed.
        </li>
      </ul>

      <p className="mt-4 text-gray-500">
        By submitting a complaint, you acknowledge that you have read and agree to these
        Terms & Policies. Non-compliance may result in restrictions or removal of access.
      </p>
    </div>
  );

  // If not rendered as a modal, return the inline content (existing behavior)
  if (!isOpen) return content;

  // Render modal
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#0f1720] rounded-2xl border border-gray-800 shadow-2xl p-6 text-white">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-bold">Terms & Policies</h2>
          <button
            aria-label="Close"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto pr-3">{content}</div>

        <div className="mt-4 flex items-center gap-3">
          <label className="inline-flex items-center gap-3">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="w-4 h-4 rounded bg-gray-700 text-purple-500 focus:ring-0"
            />
            <span className="text-sm text-gray-300">I have read and agree to the terms</span>
          </label>

          <div className="ml-auto flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              onClick={() => {
                if (!checked) return;
                onAgree && onAgree();
              }}
              className={`px-4 py-2 rounded-lg font-semibold transition ${checked ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-600/40 cursor-not-allowed"}`}
              disabled={!checked}
            >
              I Agree
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

