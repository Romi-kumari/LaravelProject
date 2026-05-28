import React, { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function HallTicket() {
  const componentRef = useRef();
  const navigate = useNavigate();
  const { id } = useParams();
  const { token } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`http://localhost:8000/api/candidate/hall-tickets/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTicket(response.data);
      } catch (err) {
        console.error('Failed to fetch hall ticket:', err);
        setError('Failed to load hall ticket. It may not exist or you do not have permission.');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (id) fetchTicket();
  }, [id, token]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: ticket ? `HallTicket_${ticket.roll_number}` : 'HallTicket',
  });

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (!componentRef.current || !ticket) return;
    try {
      setIsDownloading(true);
      const element = componentRef.current;
      
      // Create high-resolution canvas of the admit card
      const canvas = await html2canvas(element, {
        scale: 3, // extremely clear text and QR
        useCORS: true, // handles profile photos correctly
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      // Create A4 PDF (210mm x 297mm)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate dimensions maintaining aspect ratio
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgWidth / imgHeight;
      
      const margin = 20; // 20mm margin
      const contentWidth = pdfWidth - (margin * 2);
      const contentHeight = contentWidth / ratio;
      
      const xOffset = margin;
      const yOffset = (pdfHeight - contentHeight) / 2 > 10 ? (pdfHeight - contentHeight) / 2 : 15;
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, contentWidth, contentHeight);
      pdf.save(`HallTicket_${ticket.roll_number}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      alert('Failed to generate PDF. Please use the Print button instead.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-[calc(100vh-64px)]">Loading hall ticket...</div>;
  }

  if (error || !ticket) {
    return <div className="flex justify-center items-center h-[calc(100vh-64px)] text-red-500">{error || 'Hall ticket not found.'}</div>;
  }

  const { application, center, roll_number } = ticket;
  const { exam, user } = application;

  return (
    <div className="flex flex-col items-center py-xl px-md min-h-[calc(100vh-64px)] w-full">
      {/* Back Button */}
      <div className="w-full max-w-[680px] mb-md flex justify-start">
        <button 
          onClick={() => navigate('/candidate/applications')}
          className="flex items-center gap-xs text-on-surface-variant hover:text-primary transition-colors font-label-md"
        >
          <span className="material-symbols-outlined text-[20px]" data-icon="arrow_back">arrow_back</span>
          Back to Applications
        </button>
      </div>

      {/* Printable Area */}
      <div 
        ref={componentRef} 
        className="w-full max-w-[680px] bg-white border-[1.5px] border-primary rounded-lg overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.08)] print:shadow-none print:border-2"
      >
        {/* Document Header */}
        <div className="flex justify-between items-center px-lg py-md border-b-[1.5px] border-primary print:bg-[#f8fafc]">
          <div className="w-12 h-12 flex items-center justify-center bg-surface-container-low rounded">
            <span className="material-symbols-outlined text-primary text-[32px]" data-icon="security">security</span>
          </div>
          <h3 className="font-h2 text-primary font-bold tracking-wider text-xl">HALL TICKET</h3>
          <div className="text-right">
            <p className="font-label-sm text-secondary uppercase">Ticket No</p>
            <p className="font-body-md font-bold text-primary">{roll_number}</p>
          </div>
        </div>

        {/* Candidate Info Body */}
        <div className="p-lg flex gap-lg">
          {/* Passport Photo */}
          <div className="w-[120px] h-[120px] bg-surface-container border border-outline-variant rounded overflow-hidden flex-shrink-0">
            <img 
              src={user.profile_photo_path || "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.name) + "&background=random"} 
              alt="Candidate Photo" 
              className="w-full h-full object-cover" 
            />
          </div>
          
          {/* Candidate Details */}
          <div className="flex-1 grid grid-cols-1 gap-xs py-base">
            <div className="flex flex-col">
              <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Candidate Name</span>
              <span className="text-body-lg font-body-lg font-bold text-primary">{user.name}</span>
            </div>
            <div className="grid grid-cols-2 gap-sm mt-2">
              <div className="flex flex-col">
                <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Aadhaar No</span>
                <span className="text-body-md font-body-md font-semibold text-gray-800">
                  {user.aadhaar_number ? `XXXX XXXX ${user.aadhaar_number.slice(-4)}` : 'N/A'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Email</span>
                <span className="text-body-md font-body-md font-semibold text-gray-800 text-[12px]">{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-lg border-t border-outline-variant"></div>

        {/* Exam Details Row */}
        <div className="px-lg py-md grid grid-cols-4 gap-sm">
          <div className="flex flex-col col-span-2">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Exam Name</span>
            <span className="text-body-sm font-bold text-primary text-[13px]">{exam.title}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Date</span>
            <span className="text-body-sm font-bold text-primary text-[13px]">{new Date(exam.exam_date).toLocaleDateString()}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Seat</span>
            <span className="text-body-sm font-bold text-primary text-[13px]">{ticket.seat_number}</span>
          </div>
        </div>

        {/* Exam Center Row */}
        <div className="px-lg py-md bg-surface-container-low print:bg-[#f1f5f9] border-t border-b border-outline-variant/30">
          <div className="flex items-start gap-xs">
            <span className="material-symbols-outlined text-primary text-[20px] mt-0.5" data-icon="location_on">location_on</span>
            <div>
              <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px]">Exam Center</span>
              <p className="text-body-sm font-semibold text-primary leading-tight mt-1">
                {center.name} — {center.address}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Row: Instructions & QR */}
        <div className="p-lg flex justify-between items-end gap-lg">
          <div className="flex-1">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-wider text-[10px] block mb-2">Instructions</span>
            <ul className="text-[12px] text-on-surface-variant space-y-1.5 list-disc pl-sm font-medium">
              <li>Bring this printed hall ticket and a valid original photo ID (Aadhaar).</li>
              <li>Report to the exam center at least 30 minutes before the start time.</li>
              <li>Mobile phones, smartwatches, and electronic gadgets are strictly prohibited inside the examination hall.</li>
            </ul>
          </div>
          
          {/* Dynamic QR Code */}
          <div className="w-24 h-24 bg-white border border-outline-variant p-1.5 flex items-center justify-center rounded">
            <QRCodeSVG value={`${roll_number}:${user.name}:${exam.id}`} size={82} level="M" />
          </div>
        </div>
      </div>

      {/* Action Buttons (Not printed) */}
      <div className="mt-lg flex gap-md w-full max-w-[680px] print:hidden">
        <button 
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="flex-1 flex items-center justify-center gap-xs bg-primary-container text-white py-sm rounded-lg font-label-md hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait"
        >
          <span className="material-symbols-outlined text-[20px]" data-icon="download">download</span>
          {isDownloading ? 'Downloading...' : 'Download PDF'}
        </button>
        <button 
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-xs border-2 border-primary-container text-primary-container py-sm rounded-lg font-label-md hover:bg-primary-container/5 transition-colors active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]" data-icon="print">print</span>
          Print Ticket
        </button>
      </div>

      {/* Verification Disclaimer */}
      <p className="mt-md text-label-sm text-secondary italic print:hidden">
        Verification pending on exam day
      </p>
    </div>
  );
}
