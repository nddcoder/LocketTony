import React, { useEffect, useRef, useState } from 'react';

/**
 * ScrollReveal - Intersection Observer based reveal animation.
 * Follows UI UX Pro Max design system:
 * - Smooth fade-in animations on scroll
 * - Respects prefers-reduced-motion
 * - GPU-accelerated transforms only
 * - Configurable direction and delay
 * 
 * @param {string} direction - Animation direction: 'up' | 'down' | 'left' | 'right' | 'scale'
 * @param {number} delay - Animation delay in ms
 * @param {number} duration - Animation duration in ms  
 * @param {number} threshold - IntersectionObserver threshold (0-1)
 * @param {boolean} once - If true, animation only plays once
 */
const ScrollReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 600,
  threshold = 0.1,
  once = true,
  className = '',
  as: Component = 'div',
}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) {
            observer.unobserve(entry.target);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin: '0px 0px -50px 0px' }
    );

    const el = ref.current;
    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
    };
  }, [threshold, once, prefersReducedMotion]);
  const getInitialTransform = () => {
    switch (direction) {
      case 'up': return 'translateY(40px)';
      case 'down': return 'translateY(-40px)';
      case 'left': return 'translateX(40px)';
      case 'right': return 'translateX(-40px)';
      case 'scale': return 'scale(0.9)';
      default: return 'translateY(40px)';
    }
  };

  const style = prefersReducedMotion
    ? {}
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0) translateX(0) scale(1)' : getInitialTransform(),
        transition: `opacity ${duration}ms ease-out ${delay}ms, transform ${duration}ms ease-out ${delay}ms`,
        willChange: isVisible ? 'auto' : 'opacity, transform',
      };

  return (
    <Component ref={ref} className={className} style={style}>
      {children}
    </Component>
  );
};

export default ScrollReveal;
