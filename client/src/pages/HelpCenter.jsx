import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function HelpCenter() {
  const { api, showToast } = useApp();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  const faqSectionRef = useRef(null);

  const scrollToFaq = () => {
    if (faqSectionRef.current) {
      faqSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchTrigger = (query) => {
    setSearchQuery(query);
    setTimeout(scrollToFaq, 100);
  };

  // Ticket Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [ticketName, setTicketName] = useState('');
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await api.get('/support/faqs');
        if (res.data.success) {
          setFaqs(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    setSubmittingTicket(true);
    try {
      const res = await api.post('/support/tickets', {
        name: ticketName,
        email: ticketEmail,
        subject: ticketSubject,
        message: ticketMessage
      });
      if (res.data.success) {
        showToast('Support ticket submitted successfully! We will contact you soon.', 'success');
        setTicketName('');
        setTicketEmail('');
        setTicketSubject('');
        setTicketMessage('');
        setIsFormOpen(false);
      }
    } catch (err) {
      showToast('Failed to submit ticket. Please try again.', 'error');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-grow pb-xl bg-background">
      
      {/* 1. Hero Search Section */}
      <section className="relative h-[380px] md:h-[480px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div 
            className="w-full h-full bg-cover bg-center" 
            style={{ 
              backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAwkOO6Lm3EG2ltZaqXybcRx51Idc1yHbaeDl0g0BJNcHJeaJXMdXp8-zGpewFGVDXmI9kKYgkU3mL2H57Sx15xFQOa7Sy3ynxBsLkoQJBDR6k_61ly0WyfNIvJnFp5EEkd48nlOEfvDc4CppVsYaXulMBZvrVQbN0KOy24gmRb4MRjIc2r1Zh-1OSVabeR_ahcZDX1qb5H_iXjlQVhBdgz_RSvyIBhAJgby2b-n9HvWXK82f4i4G9Fsw')" 
            }}
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>
        </div>

        <div className="relative z-10 w-full max-w-3xl px-margin-mobile text-center text-white space-y-md">
          <h1 className="font-display-lg text-[32px] md:text-display-lg font-extrabold drop-shadow-md">
            How can we help you today?
          </h1>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              scrollToFaq();
            }}
            className="bg-white/90 backdrop-blur-md rounded-full p-2 flex items-center shadow-xl border border-white/20"
          >
            <span className="material-symbols-outlined ml-md text-primary scale-110">search</span>
            <input 
              className="w-full bg-transparent border-none focus:ring-0 px-md py-sm font-body-lg text-body-lg text-on-surface outline-none" 
              placeholder="Search for articles, tracking, or FAQs..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="bg-primary text-white px-xl py-sm rounded-full font-label-md text-label-md hover:bg-emerald-700 transition-all active:scale-95 font-bold">
              Search
            </button>
          </form>
          <div className="flex flex-wrap justify-center gap-sm mt-md">
            <span className="text-white/95 text-label-sm font-medium">Popular:</span>
            <button type="button" onClick={() => handleSearchTrigger('Refund')} className="text-white text-label-sm underline hover:text-primary-fixed-dim">Refund status</button>
            <button type="button" onClick={() => handleSearchTrigger('Delivery')} className="text-white text-label-sm underline hover:text-primary-fixed-dim">Delivery areas</button>
            <button type="button" onClick={() => handleSearchTrigger('damaged')} className="text-white text-label-sm underline hover:text-primary-fixed-dim">Damaged items</button>
          </div>
        </div>
      </section>

      {/* 2. Popular Topics Grid (Bento Style) */}
      <section className="py-xl max-w-container-max mx-auto px-lg">
        <div className="mb-lg text-left">
          <h2 className="font-headline-xl text-headline-xl text-primary font-bold">Browse Topics</h2>
          <p className="text-on-surface-variant font-body-md mt-xs">Find quick solutions to common questions</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter">
          {/* Shipping */}
          <button 
            type="button"
            onClick={() => handleSearchTrigger('delivery')}
            className="group flex flex-col items-center justify-center p-xl bg-white border border-outline-variant/30 rounded-xl hover:shadow-md hover:-translate-y-1 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">local_shipping</span>
            </div>
            <span className="font-label-md text-label-md text-center font-bold text-on-surface">Shipping & Delivery</span>
          </button>
          
          {/* Returns */}
          <button 
            type="button"
            onClick={() => handleSearchTrigger('refund')}
            className="group flex flex-col items-center justify-center p-xl bg-white border border-outline-variant/30 rounded-xl hover:shadow-md hover:-translate-y-1 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">assignment_return</span>
            </div>
            <span className="font-label-md text-label-md text-center font-bold text-on-surface">Returns & Refunds</span>
          </button>

          {/* Account */}
          <button 
            type="button"
            onClick={() => handleSearchTrigger('account')}
            className="group flex flex-col items-center justify-center p-xl bg-white border border-outline-variant/30 rounded-xl hover:shadow-md hover:-translate-y-1 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">manage_accounts</span>
            </div>
            <span className="font-label-md text-label-md text-center font-bold text-on-surface">Account Settings</span>
          </button>

          {/* Payments */}
          <button 
            type="button"
            onClick={() => handleSearchTrigger('card')}
            className="group flex flex-col items-center justify-center p-xl bg-white border border-outline-variant/30 rounded-xl hover:shadow-md hover:-translate-y-1 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">payments</span>
            </div>
            <span className="font-label-md text-label-md text-center font-bold text-on-surface">Payments & Billing</span>
          </button>

          {/* Freshness */}
          <button 
            type="button"
            onClick={() => handleSearchTrigger('quality')}
            className="group flex flex-col items-center justify-center p-xl bg-white border border-outline-variant/30 rounded-xl hover:shadow-md hover:-translate-y-1 transition-all col-span-2 md:col-span-1"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">eco</span>
            </div>
            <span className="font-label-md text-label-md text-center font-bold text-on-surface">Freshness Guarantee</span>
          </button>
        </div>
      </section>

      {/* 3. FAQs Accordion Section */}
      <section ref={faqSectionRef} className="py-xl bg-surface-container-low/50 border-t border-b border-outline-variant/10">
        <div className="max-w-4xl mx-auto px-lg">
          <div className="text-center mb-xl">
            <h2 className="font-headline-xl text-headline-xl text-primary font-bold">Frequently Asked Questions</h2>
            <p className="text-on-surface-variant font-body-md mt-sm">Quick answers to things you might be wondering about.</p>
          </div>

          {loading ? (
            <div className="space-y-sm">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-white rounded-xl border border-outline-variant/10 animate-pulse" />
              ))}
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="text-center py-lg text-on-surface-variant font-medium">
              No matching FAQs found for your search query.
            </div>
          ) : (
            <div className="space-y-sm">
              {filteredFaqs.map((faq, idx) => (
                <div key={faq._id || idx} className="bg-white rounded-xl border border-outline-variant/30 overflow-hidden shadow-sm">
                  <button 
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-md text-left hover:bg-surface-container-low/40 transition-colors font-bold"
                  >
                    <span className="font-label-md text-label-md text-on-surface">{faq.question}</span>
                    <span className={`material-symbols-outlined text-outline transition-transform duration-300 ${
                      activeFaq === idx ? 'rotate-180' : ''
                    }`}>
                      expand_more
                    </span>
                  </button>
                  
                  <div 
                    className="transition-all duration-300 overflow-hidden"
                    style={{ maxHeight: activeFaq === idx ? '200px' : '0px' }}
                  >
                    <div className="p-md text-body-md text-on-surface-variant border-t border-outline-variant/10 leading-relaxed bg-surface-container-low/10">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Still Need Help? Support Contact Columns */}
      <section className="py-xl max-w-container-max mx-auto px-lg">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-center">
          
          {/* Left Column: Support Cards */}
          <div className="text-left space-y-md">
            <div>
              <h2 className="font-headline-xl text-headline-xl text-primary font-bold">Still need help?</h2>
              <p className="text-body-lg text-on-surface-variant mt-xs leading-relaxed">
                Our dedicated FreshSupport team is available 24/7 to assist you with any questions about your orders, accounts, or our fresh produce.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <button 
                onClick={() => showToast('Opening support chat... (simulation)', 'success')}
                className="flex items-center gap-md p-md bg-white border border-outline-variant/30 rounded-xl hover:border-primary hover:shadow-md transition-all text-left"
              >
                <div className="p-sm bg-secondary-container rounded-lg text-primary">
                  <span className="material-symbols-outlined">forum</span>
                </div>
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Chat with Us</div>
                  <div className="text-label-sm text-on-surface-variant">Avg. wait: 2 mins</div>
                </div>
              </button>

              <button 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center gap-md p-md bg-white border border-outline-variant/30 rounded-xl hover:border-primary hover:shadow-md transition-all text-left"
              >
                <div className="p-sm bg-secondary-container rounded-lg text-primary">
                  <span className="material-symbols-outlined">mail</span>
                </div>
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Submit Ticket</div>
                  <div className="text-label-sm text-on-surface-variant">Response within 4h</div>
                </div>
              </button>

              <button 
                onClick={() => showToast('Dialing 1-800-FRESH-H... (simulation)', 'success')}
                className="flex items-center gap-md p-md bg-white border border-outline-variant/30 rounded-xl hover:border-primary hover:shadow-md transition-all text-left"
              >
                <div className="p-sm bg-secondary-container rounded-lg text-primary">
                  <span className="material-symbols-outlined">call</span>
                </div>
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Call Support</div>
                  <div className="text-label-sm text-on-surface-variant">1-800-FRESH-H</div>
                </div>
              </button>

              <div className="flex items-center gap-md p-md bg-surface-container-low border border-transparent rounded-xl">
                <div className="p-sm bg-tertiary-container rounded-lg text-on-tertiary-container">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                </div>
                <div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Happy Customers</div>
                  <div className="text-label-sm text-on-surface-variant font-medium">98% satisfaction rate</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Support Representative Canvas */}
          <div className="relative rounded-2xl overflow-hidden shadow-lg h-96 lg:h-[500px] border border-outline-variant/20">
            <div 
              className="w-full h-full bg-cover bg-center" 
              style={{
                backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDOJ5Sg_kIDqriyS5Uu961saW4N18J8kMae8XwfjzLyPAvwrjmkmRKNIpBeyGSig-E59fholwBVMMZp6BjQJ_0KcmjeCQapUD0NbbemQ3LeOAbT7oPLh7xdvywvG0O03SUgFIHN7ouW7moDWkf3a_CbrTJA2RkD-rqMwDzc6oriE_2CoE4uLSonU6voj4FS0cZuFsM4mewY737kRakghFFmS8zukYo6aB1rj3lasg96FU1SCjHMccaMoA')"
              }}
            />
            <div className="absolute bottom-md left-md right-md bg-white/90 backdrop-blur-md p-md rounded-xl border border-white/40 text-left shadow-sm">
              <div className="flex items-center gap-sm mb-xs">
                <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                <span className="text-label-sm font-bold text-primary">Support Online</span>
              </div>
              <p className="text-label-sm text-on-surface-variant font-medium">
                "We're here to ensure your farm-to-table experience is seamless." — Sarah, Support Lead
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 5. TICKET FORM SUBMISSION MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-[150] flex items-center justify-center p-md">
          <div className="bg-white rounded-2xl max-w-lg w-full p-lg border border-outline-variant/30 shadow-2xl relative animate-float-short text-left">
            <button 
              onClick={() => setIsFormOpen(false)}
              className="absolute top-md right-md text-on-surface-variant hover:text-error"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            
            <h3 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">Submit a Support Ticket</h3>
            <p className="text-label-sm text-on-surface-variant mb-md leading-relaxed">
              Fill in the form below. Our support agents will open a query and email you a case reference code.
            </p>

            <form onSubmit={handleTicketSubmit} className="space-y-md">
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="Carlos Carter"
                  className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary"
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="carlos.carter@example.com"
                  className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary"
                  value={ticketEmail}
                  onChange={(e) => setTicketEmail(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Subject</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Missing refund credit"
                  className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-medium text-on-surface-variant">Message Details</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your issue or question..."
                  className="p-sm rounded-lg border border-outline-variant bg-surface text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary"
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                />
              </div>

              <div className="flex gap-md pt-sm justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsFormOpen(false)}
                  className="border border-outline-variant text-on-surface px-md py-sm rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingTicket}
                  className="bg-primary text-on-primary px-xl py-sm rounded-lg font-bold shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submittingTicket ? 'Submitting...' : 'Submit Query'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
