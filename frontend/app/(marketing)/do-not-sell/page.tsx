import { Metadata } from 'next';
import DoNotSellForm from '@/components/DoNotSellForm';

export const metadata: Metadata = {
  title: 'Do Not Sell My Info | Anime Nation India',
  description: 'Do Not Sell or Share My Personal Information',
};

export default function DoNotSellPage() {
  return (
    <div className="bg-[#050716] min-h-screen pt-32 lg:pt-36 pb-16">
      <div className="container mx-auto px-4 max-w-[900px]">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 border-b border-[#2A2B30] pb-6">
          Do Not Sell or Share My Personal Information
        </h1>
        <div className="prose prose-invert max-w-none text-gray-300 space-y-6">
          <p className="text-lg">
            Under certain US state privacy laws (such as the CCPA), you have the right to opt-out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of your personal information to third parties.
          </p>

          <div className="bg-[#121326] p-6 rounded-xl border border-[#2A2B30] mt-8">
            <h3 className="text-xl text-white font-bold mb-4">Submit an Opt-Out Request</h3>
            <p className="mb-6">
              To exercise your right to opt-out, please fill out the form below or adjust your cookie preferences using our Cookie Consent Tool.
            </p>
            <DoNotSellForm />
          </div>
        </div>
      </div>
    </div>
  );
}
