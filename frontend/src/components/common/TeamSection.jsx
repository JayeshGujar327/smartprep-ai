import { useState, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import { DEVELOPER_TEAM } from "../../constants/team";
import { Code2, Mail, Users, ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.08,
    },
  },
};

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 40, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 210,
      damping: 20,
    },
  },
};

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "DV"
  );
}

function SquirclePortrait({ name, image }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden bg-slate-950">
      {!image || imgError ? (
        <div className="w-full h-full bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white flex items-center justify-center font-black text-5xl tracking-tight group-hover:scale-110 transition-transform duration-700 ease-out">
          {getInitials(name)}
        </div>
      ) : (
        <img
          src={image}
          alt={name}
          loading="eager"
          decoding="async"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top scale-[1.08] group-hover:scale-[1.16] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      )}

      {/* Subtle developer dot-grid texture revealed on hover */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-25 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Light shimmer sweep across portrait */}
      <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12" />

      {/* Soft bottom vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
    </div>
  );
}

function SocialButton({ href, label, hoverClass, children }) {
  const isExternal = href && href !== "#" && !href.startsWith("mailto:");
  return (
    <motion.a
      whileHover={{ y: -4, scale: 1.15 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 420, damping: 16 }}
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noreferrer" : undefined}
      aria-label={label}
      className={`w-9 h-9 rounded-xl bg-white text-slate-600 border border-slate-200/90 flex items-center justify-center transition-colors duration-200 shadow-xs ${hoverClass}`}
    >
      {children}
    </motion.a>
  );
}

function StaggeredWaveCard({ dev, index }) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothRotateX = useSpring(tiltX, springConfig);
  const smoothRotateY = useSpring(tiltY, springConfig);
  const smoothSpotX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const smoothSpotY = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const spotlightBg = useMotionTemplate`radial-gradient(260px circle at ${smoothSpotX}px ${smoothSpotY}px, rgba(59, 130, 246, 0.18), transparent 75%)`;
  const borderGlowBg = useMotionTemplate`radial-gradient(220px circle at ${smoothSpotX}px ${smoothSpotY}px, rgba(99, 102, 241, 0.55), transparent 70%)`;

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    const normX = (x / rect.width - 0.5) * 2;
    const normY = (y / rect.height - 0.5) * 2;
    tiltX.set(-normY * 7);
    tiltY.set(normX * 7);
  };

  const handleMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  // Wave stagger arrangement: Cards 1 & 3 sit lower, Cards 2 & 4 sit elevated
  const isLowered = index % 2 === 0;

  return (
    <motion.div
      variants={CARD_VARIANTS}
      className={`flex flex-col items-center text-center group ${
        isLowered ? "lg:mt-12" : "lg:mt-0"
      }`}
    >
      {/* Gentle continuous floating motion */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { y: isLowered ? [0, -6, 0] : [0, 6, 0] }
        }
        transition={{
          duration: 4.4 + index * 0.35,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ perspective: 1000 }}
        className="relative w-full max-w-[270px]"
      >
        {/* Ambient outer halo */}
        <div className="pointer-events-none absolute -inset-2 rounded-[2.75rem] bg-gradient-to-tr from-blue-500 via-indigo-500 to-violet-500 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500" />

        {/* Interactive 3D Squircle Frame */}
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: smoothRotateX,
                  rotateY: smoothRotateY,
                  transformStyle: "preserve-3d",
                }
          }
          whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.03 }}
          transition={{ type: "spring", stiffness: 280, damping: 18 }}
          className="relative rounded-[2.4rem] p-2 bg-white border border-slate-200/90 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.16)] group-hover:shadow-[0_28px_60px_-14px_rgba(37,99,235,0.28)] group-hover:border-blue-300/80 transition-all duration-500"
        >
          {/* Dynamic cursor border highlight */}
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-[2.4rem] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: borderGlowBg }}
          />

          <div className="relative rounded-[2rem] overflow-hidden">
            {/* Cursor interior spotlight */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: spotlightBg }}
            />
            <SquirclePortrait
              key={dev.image || dev.name}
              name={dev.name}
              image={dev.image}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Clean Details & Social Dock Below Squircle */}
      <div className="mt-5 flex flex-col items-center">
        <div className="flex items-center justify-center gap-1">
          <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-700 transition-colors duration-300">
            {dev.name}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-blue-600 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
        </div>

        <div className="mt-1.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-[11px] font-extrabold group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300 shadow-2xs">
          <Code2 className="w-3.5 h-3.5 shrink-0" />
          <span>{dev.role}</span>
        </div>

        <div className="mt-3.5 flex items-center justify-center gap-2.5">
          <SocialButton
            href={dev.github}
            label={`${dev.name} GitHub`}
            hoverClass="hover:bg-slate-900 hover:text-white hover:border-slate-900"
          >
            <FaGithub className="w-4 h-4" />
          </SocialButton>
          <SocialButton
            href={dev.linkedin}
            label={`${dev.name} LinkedIn`}
            hoverClass="hover:bg-blue-600 hover:text-white hover:border-blue-600"
          >
            <FaLinkedin className="w-4 h-4" />
          </SocialButton>
          <SocialButton
            href={dev.email}
            label={`Email ${dev.name}`}
            hoverClass="hover:bg-indigo-600 hover:text-white hover:border-indigo-600"
          >
            <Mail className="w-4 h-4" />
          </SocialButton>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Staggered Wave 4-Card Showcase displaying the 4 developers and their roles.
 */
export function TeamSection({ showHeader = true }) {
  return (
    <div className="w-full">
      {showHeader && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Users className="w-3.5 h-3.5" />
            Development Team
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Meet the 4 Developers Behind SmartPrep AI
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Built by a dedicated team of 4 engineers to help students prepare smarter across all engineering branches.
          </p>
        </motion.div>
      )}

      {/* Staggered Wave 4-Card Row */}
      <motion.div
        variants={CONTAINER_VARIANTS}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-7 pb-6"
      >
        {DEVELOPER_TEAM.map((dev, index) => (
          <StaggeredWaveCard
            key={`${dev.name}-${index}`}
            dev={dev}
            index={index}
          />
        ))}
      </motion.div>
    </div>
  );
}

export default TeamSection;
