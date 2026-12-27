import { profile, fullName } from '@/content/profile'

// Coordinates are in the source JPEG's 1096 x 1600 pixel space.
const silhouette = `M319 302 L312 276 Q294 253 298 227 Q303 197 325 180
  Q356 153 388 160 Q415 164 438 182 Q456 198 460 250
  C469 231 486 252 481 276 Q476 298 463 299 L484 365
  Q502 361 511 370 L534 383 L619 410 Q649 416 665 464
  Q683 497 689 557 Q701 595 702 634 Q733 644 720 684
  L730 816 Q731 833 717 838 L719 894 L728 923 L730 955
  L294 955 L296 895 Q270 872 306 808 L309 794 L303 762
  Q276 743 260 653 Q239 526 252 485 Q263 451 289 441
  L337 416 L356 390 L372 385 L365 365 L344 344
  C315 344 299 291 319 302 Z
  M613 729 Q628 739 632 725 L645 791 L646 832 L664 844
  Q666 882 651 911 L640 924 L622 835 L622 791 Z`

export function Portrait() {
  return profile.useOriginalMask ? (
    <svg viewBox="238 150 500 800" role="img" aria-label={fullName} className="portrait-art">
      <defs>
        <clipPath id="profile-cutout">
          <path clipRule="evenodd" d={silhouette} />
        </clipPath>
      </defs>
      <image href={profile.portrait} width="1096" height="1600" clipPath="url(#profile-cutout)" />
    </svg>
  ) : (
    <img className="portrait-art" src={profile.portrait} alt={fullName} />
  )
}
