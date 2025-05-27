import ArrowBack from '@/components/icons/Arrow_back_ios';
import ArrowForward from '@/components/icons/Arrow_forward_ios';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center">
      <button 
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))} 
        disabled={currentPage === 1}
        className={`px-2 py-2 rounded-full shadow-md transition-colors ${
          currentPage === 1 
            ? 'bg-white text-gray-300' 
            : 'bg-black text-white'
        }`}
      >
        <ArrowBack />
      </button>
      <span className="px-4 py-2 text-gray-500">
        {currentPage} van {totalPages}
      </span>
      <button 
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))} 
        disabled={currentPage === totalPages}
        className={`px-2 py-2 rounded-full shadow-md transition-colors ${
          currentPage === totalPages 
            ? 'bg-white text-gray-300' 
            : 'bg-black text-white'
        }`}
      >
        <ArrowForward />
      </button>
    </div>
  );
}