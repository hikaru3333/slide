import numpy as np
import matplotlib.pyplot as plt

# パラメータの設定
chi2 = 1  # |χ^(2)| のスケールを 1 に
E1 = 2000    # E1 の強度 (任意単位)
E2 = 1    # E2 の強度 (任意単位)
Delta_k = 1e5  # 位相不整合量 (1/m)

# z の範囲 (0 から 10π/Δk まで)
z_max = 6 * np.pi / Delta_k
z_values = np.linspace(0, z_max, 100)  # z を 500分割

# 和周波光強度 I3 の計算
I3_values = (np.abs(chi2 * E1 * E2) ) * np.abs((np.sin(Delta_k * z_values / 2) ) / ( (Delta_k * z_values / 2)) ) * z_values 

# プロット
plt.figure(figsize=(10, 6))
plt.tick_params(direction='in')
plt.tick_params(which="both", top=True, right=True, bottom=True, left=True)
plt.plot(z_values, I3_values, label=r"$I_3 \propto \frac{\sin^2 (\Delta k z / 2)}{(\Delta k z / 2)^2}z^2$")


I3_values = (np.abs(chi2 * E1 * E2) ) * z_values 
plt.plot(z_values, I3_values)


# x軸のラベルを π/Δk, 2π/Δk, 3π/Δk, ... にする
pi_over_Delta_k = np.pi / Delta_k
xticks_positions = np.arange(0, z_max , pi_over_Delta_k)
xticks_labels = [rf"${i}\pi/\Delta k$" if i > 0 else "0" for i in range(len(xticks_positions))]

plt.xticks(xticks_positions, xticks_labels)

# 軸ラベルとタイトル
plt.xlabel(r"Crystal Length")
plt.ylabel(r"Absolute value of electric field (arb. units)")
#plt.title("SFG Intensity vs Propagation Distance")
#plt.grid(True)
#plt.legend()
plt.show()
