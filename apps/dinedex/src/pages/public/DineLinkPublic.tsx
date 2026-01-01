import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

// Extend window interface for analytics
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

interface RestaurantData {
  id: string;
  name: string;
  slug?: string;
  phone?: string;
  email?: string;
  address?: string;
  logo_url?: string;
  cover_url?: string;
  settings?: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    googleReview?: string;
    dineLink?: {
      enabled?: boolean;
      tagline?: string;
      welcomeMessage?: string;
      services?: Record<string, boolean>;
      usefulLinks?: Array<{
        id: string;
        title: string;
        url: string;
        icon: string;
        enabled: boolean;
      }>;
      appearance?: {
        primaryColor?: string;
        buttonStyle?: 'rounded' | 'square' | 'pill';
      };
    };
  };
}

// SVG Icons
const PhoneIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const MailIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const LocationIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const CalendarIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const MenuIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const ShoppingBagIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);

const StarIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const ChevronRightIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const FacebookIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const TikTokIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const GoogleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const LinkIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

// Icon mapping
const linkIcons: Record<string, React.FC<{ className?: string }>> = {
  menu: MenuIcon,
  calendar: CalendarIcon,
  cart: ShoppingBagIcon,
  link: LinkIcon,
};

// Loading skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
    <div className="h-48 bg-gray-200 animate-pulse" />
    <div className="max-w-md mx-auto px-4 -mt-16 space-y-6">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="w-28 h-28 rounded-full bg-gray-200 mx-auto mb-4 animate-pulse" />
        <div className="h-8 bg-gray-200 rounded-lg w-3/4 mx-auto mb-4 animate-pulse" />
        <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse" />
      </div>
    </div>
  </div>
);

export default function DineLinkPublic() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!slug) {
        setError('Invalid restaurant link');
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('slug', slug)
          .single();

        if (fetchError || !data) {
          setError('Restaurant not found');
          setLoading(false);
          return;
        }

        const restaurantData = data as unknown as RestaurantData;

        if (restaurantData.settings?.dineLink?.enabled === false) {
          setError('This link is currently disabled');
          setLoading(false);
          return;
        }

        setRestaurant(restaurantData);

        if (typeof window !== 'undefined' && window.gtag) {
          window.gtag('event', 'page_view', {
            page_title: restaurantData.name,
            page_location: window.location.href,
          });
        }
      } catch (err) {
        console.error('Error fetching restaurant:', err);
        setError('Failed to load restaurant');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [slug]);

  const formatUrl = (url: string): string => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `https://${url}`;
  };

  const isValidSocialUrl = (url: string | undefined): boolean => {
    if (!url) return false;
    const formatted = formatUrl(url);
    try {
      new URL(formatted);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (restaurant) {
      document.title = `${restaurant.name} | ManageRestro`;
    } else if (error) {
      document.title = 'Restaurant Not Found | ManageRestro';
    } else {
      document.title = 'Loading... | ManageRestro';
    }
  }, [restaurant, error]);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-orange-100 flex items-center justify-center">
            <svg className="w-12 h-12 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Restaurant Not Found</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            {error || 'The restaurant you\'re looking for doesn\'t exist or has been removed.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Go Back
            </button>
            <Link
              to="/"
              className="px-6 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors shadow-md"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dineLinkSettings = restaurant.settings?.dineLink || {};
  const primaryColor = dineLinkSettings.appearance?.primaryColor || '#f97316';
  const buttonStyle = dineLinkSettings.appearance?.buttonStyle || 'rounded';
  const restaurantSettings = restaurant.settings || {};
  const enabledServices = dineLinkSettings.services || {};
  
  const serviceButtons = [
    {
      id: 'reservation',
      label: 'Book a Table',
      icon: CalendarIcon,
      enabled: enabledServices.reservation || enabledServices.reservations || enabledServices.dineIn,
      url: `/dinedex/customer/entry?restaurant=${restaurant.id}&type=reservation`,
    },
    {
      id: 'menu',
      label: 'View Menu',
      icon: MenuIcon,
      enabled: enabledServices.menu || enabledServices.shareMenu,
      url: `/dinedex/customer/menu?restaurant=${restaurant.id}`,
    },
    {
      id: 'order',
      label: 'Order Online',
      icon: ShoppingBagIcon,
      enabled: enabledServices.orders || enabledServices.takeaway || enabledServices.delivery,
      url: `/dinedex/customer/entry?restaurant=${restaurant.id}&type=order`,
    },
    {
      id: 'review',
      label: 'Leave a Review',
      icon: StarIcon,
      enabled: enabledServices.reviews || enabledServices.review,
      url: `https://www.google.com/search?q=${encodeURIComponent(restaurant.name + ' ' + (restaurant.address || ''))} reviews`,
      external: true,
    },
  ].filter(btn => btn.enabled);

  const usefulLinks = (dineLinkSettings.usefulLinks || []).filter(link => link.enabled && link.url);

  const socialLinks = {
    facebook: isValidSocialUrl(restaurantSettings.facebook as string | undefined) 
      ? formatUrl(restaurantSettings.facebook as string) 
      : null,
    instagram: isValidSocialUrl(restaurantSettings.instagram as string | undefined)
      ? formatUrl(restaurantSettings.instagram as string)
      : null,
    tiktok: isValidSocialUrl(restaurantSettings.tiktok as string | undefined)
      ? formatUrl(restaurantSettings.tiktok as string)
      : null,
    googleReview: isValidSocialUrl(restaurantSettings.googleReview as string | undefined)
      ? formatUrl(restaurantSettings.googleReview as string)
      : null,
  };

  const getInitial = () => {
    if (!restaurant.name) return 'R';
    return restaurant.name.charAt(0).toUpperCase();
  };

  const getButtonClasses = () => {
    switch (buttonStyle) {
      case 'pill':
        return 'rounded-full';
      case 'square':
        return 'rounded-lg';
      default:
        return 'rounded-xl';
    }
  };

  const hasSocialLinks = Object.values(socialLinks).some(link => link !== null);

  const trackClick = (linkType: string, linkLabel: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'click', {
        event_category: 'DineLink',
        event_label: linkLabel,
        link_type: linkType,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100">
      <div className="relative overflow-hidden">
        {restaurant.cover_url ? (
          <div className="h-56 md:h-64 bg-cover bg-center relative">
            <img
              src={restaurant.cover_url}
              alt={`${restaurant.name} cover`}
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          </div>
        ) : (
          <div
            className="h-56 md:h-64 relative"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 50%, ${primaryColor}bb 100%)`,
            }}
          />
        )}

        <div className="relative -mt-20 mb-4 px-4">
          <div className="max-w-md mx-auto">
            {restaurant.logo_url ? (
              <img
                src={restaurant.logo_url}
                alt={`${restaurant.name} logo`}
                className="w-32 h-32 md:w-36 md:h-36 rounded-full mx-auto border-4 border-white shadow-2xl object-cover bg-white"
                loading="eager"
              />
            ) : (
              <div
                className="w-32 h-32 md:w-36 md:h-36 rounded-full mx-auto border-4 border-white shadow-2xl flex items-center justify-center text-5xl md:text-6xl font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {getInitial()}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pb-12 space-y-6">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-6 md:p-8 text-center -mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{restaurant.name}</h1>

          {dineLinkSettings.tagline && (
            <p className="text-base md:text-lg text-gray-600 mb-6 italic font-medium leading-relaxed">
              {dineLinkSettings.tagline}
            </p>
          )}

          {hasSocialLinks && (
            <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('social', 'Facebook')}
                  className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all hover:scale-110 active:scale-95 shadow-lg"
                  aria-label="Visit our Facebook page"
                >
                  <FacebookIcon />
                </a>
              )}
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('social', 'Instagram')}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 text-white flex items-center justify-center hover:opacity-90 transition-all hover:scale-110 active:scale-95 shadow-lg"
                  aria-label="Visit our Instagram page"
                >
                  <InstagramIcon />
                </a>
              )}
              {socialLinks.tiktok && (
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('social', 'TikTok')}
                  className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-all hover:scale-110 active:scale-95 shadow-lg"
                  aria-label="Visit our TikTok page"
                >
                  <TikTokIcon />
                </a>
              )}
              {socialLinks.googleReview && (
                <a
                  href={socialLinks.googleReview}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('social', 'Google Review')}
                  className="w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-700 flex items-center justify-center hover:border-gray-400 hover:bg-gray-50 transition-all hover:scale-110 active:scale-95 shadow-lg"
                  aria-label="Leave us a Google review"
                >
                  <GoogleIcon />
                </a>
              )}
            </div>
          )}

          {(restaurant.phone || restaurant.email || restaurant.address) && (
            <div className="space-y-3 text-sm md:text-base text-gray-600 border-t border-gray-100 pt-6">
              {restaurant.phone && (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0">
                    <PhoneIcon />
                  </div>
                  <a 
                    href={`tel:${restaurant.phone.replace(/\s/g, '')}`} 
                    className="hover:text-orange-600 transition-colors font-medium"
                  >
                    {restaurant.phone}
                  </a>
                </div>
              )}
              {restaurant.email && (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0">
                    <MailIcon />
                  </div>
                  <a 
                    href={`mailto:${restaurant.email}`} 
                    className="hover:text-orange-600 transition-colors font-medium break-all"
                  >
                    {restaurant.email}
                  </a>
                </div>
              )}
              {restaurant.address && (
                <div className="flex items-start justify-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0 mt-0.5">
                    <LocationIcon />
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(restaurant.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClick('contact', 'Address')}
                    className="hover:text-orange-600 transition-colors font-medium text-center leading-relaxed"
                  >
                    {restaurant.address}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {dineLinkSettings.welcomeMessage && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-6 md:p-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
            <div className="text-center">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-4">Welcome</h2>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed whitespace-pre-line">
                {dineLinkSettings.welcomeMessage}
              </p>
            </div>
          </div>
        )}

        {(serviceButtons.length > 0 || usefulLinks.length > 0) && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-5 md:p-6 space-y-3">
            {serviceButtons.map((button) => {
              const IconComponent = button.icon;
              const isExternal = 'external' in button && button.external;
              const commonClassName = `flex items-center justify-between w-full px-6 py-4 md:py-5 ${getButtonClasses()} text-white font-semibold transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] shadow-lg group`;
              const commonStyle = { backgroundColor: primaryColor };
              
              const buttonContent = (
                <>
                  <div className="flex items-center gap-3 md:gap-4">
                    <IconComponent className="w-5 h-5 md:w-6 md:h-6" />
                    <span className="text-base md:text-lg">{button.label}</span>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              );
              
              return isExternal ? (
                <a
                  key={button.id}
                  href={button.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('service', button.label)}
                  className={commonClassName}
                  style={commonStyle}
                >
                  {buttonContent}
                </a>
              ) : (
                <Link
                  key={button.id}
                  to={button.url}
                  onClick={() => trackClick('service', button.label)}
                  className={commonClassName}
                  style={commonStyle}
                >
                  {buttonContent}
                </Link>
              );
            })}

            {usefulLinks.map((link) => {
              const IconComponent = linkIcons[link.icon] || LinkIcon;
              const formattedUrl = formatUrl(link.url);
              return (
                <a
                  key={link.id}
                  href={formattedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick('custom_link', link.title)}
                  className={`flex items-center justify-between w-full px-6 py-4 md:py-5 ${getButtonClasses()} text-white font-semibold transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] shadow-lg group`}
                  style={{ backgroundColor: primaryColor }}
                >
                  <div className="flex items-center gap-3 md:gap-4">
                    <IconComponent className="w-5 h-5 md:w-6 md:h-6" />
                    <span className="text-base md:text-lg">{link.title}</span>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </a>
              );
            })}
          </div>
        )}

        {serviceButtons.length === 0 && usefulLinks.length === 0 && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <LinkIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">No links available at the moment.</p>
          </div>
        )}

        <div className="text-center py-6">
          <p className="text-xs md:text-sm text-gray-400">
            Powered by{' '}
            <span className="text-orange-500 font-semibold hover:text-orange-600 transition-colors">
              ManageRestro
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
