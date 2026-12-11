/** Cột trái của Đăng nhập / Đăng ký — Figma 517:3136: mâm nem + 3 cam kết. */

const BENEFITS = [
  { icon: '/images/user/benefit-leaf.svg', size: 'w-7 h-[30.9px]', lines: ['Đặc sản', 'Thanh Hóa'], framed: true },
  { icon: '/images/user/benefit-shield.svg', size: 'w-[27px] h-[30.9px]', lines: ['Đảm bảo', 'chất lượng'], framed: true },
  { icon: '/images/user/benefit-truck.svg', size: 'size-14', lines: ['Giao hàng', 'toàn quốc'], framed: false },
];

export function AuthShowcase() {
  return (
    <div className="hidden xl:flex w-[574px] shrink-0 flex-col items-center justify-center gap-[9px] pt-[90px]">
      <img
        src="/images/user/auth-tray.webp"
        alt="Mâm nem chua Thanh Hóa gói lá chuối"
        className="h-[402px] w-[536px] object-contain"
      />
      <div className="flex items-start gap-[22px] pl-6 pt-5">
        {BENEFITS.map((benefit, index) => (
          <div key={benefit.icon} className="flex items-start gap-[22px]">
            {index > 0 && <span aria-hidden className="h-[57px] w-px bg-[#E5D5BE]" />}
            <div className="flex h-[105px] w-[134px] flex-col items-center gap-1">
              {benefit.framed ? (
                <span className="grid size-14 place-items-center rounded-full bg-[#EBF2CD]">
                  <img src={benefit.icon} alt="" className={benefit.size} />
                </span>
              ) : (
                <img src={benefit.icon} alt="" className={benefit.size} />
              )}
              <p className="text-center text-lg leading-[22px] text-[#15331F]">
                {benefit.lines[0]}
                <br />
                {benefit.lines[1]}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
