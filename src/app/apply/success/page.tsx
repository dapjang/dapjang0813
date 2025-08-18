import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          신청이 완료되었습니다!
        </h1>
        
        <p className="text-gray-600 mb-8">
          입력해주신 정보를 바탕으로 AI가 맞춤형 기획서를 생성하고 있습니다.
          <br />
          생성이 완료되면 연락드리겠습니다.
        </p>
        
        <div className="space-y-4">
          <Link
            href="/apply"
            className="block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            추가 신청하기
          </Link>
          
          <Link
            href="/"
            className="block w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
} 