import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _userIdController = TextEditingController(text: '555-001');
  final _passwordController = TextEditingController(text: 'oceanic123');
  bool _obscurePassword = true;
  String? _errorText;

  @override
  void dispose() {
    _userIdController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _handleLogin() {
    final store = AppScope.of(context);
    final err = store.login(_userIdController.text, _passwordController.text);
    if (err != null) {
      setState(() => _errorText = err);
      return;
    }
    setState(() => _errorText = null);
    if (store.currentUser?.requiresPasswordChange == true) {
      context.go('/ganti-kata-sandi?first=1');
    } else {
      context.go('/beranda');
    }
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SizedBox.expand(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(28, 28, 28, 28),
            child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Center(child: OceanicEmblem(size: 158)),
              const SizedBox(height: 8),
              const Center(child: OceanicWordmark(width: 158)),
              const SizedBox(height: 28),
              const Text(
                'Masukan User ID',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: OceanicColors.textDark,
                ),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: _userIdController,
                textInputAction: TextInputAction.next,
                decoration: const InputDecoration(
                  hintText: 'Contoh: 555-001 atau 333-001',
                ),
              ),
              const SizedBox(height: 18),
              const Text(
                'Kata sandi',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: OceanicColors.textDark,
                ),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: _passwordController,
                obscureText: _obscurePassword,
                onSubmitted: (_) => _handleLogin(),
                decoration: InputDecoration(
                  hintText: 'Masukkan kata sandi',
                  suffixIcon: IconButton(
                    icon: Icon(
                      _obscurePassword
                          ? Icons.visibility_outlined
                          : Icons.visibility_off_outlined,
                      color: OceanicColors.textSecondary,
                      size: 20,
                    ),
                    onPressed: () =>
                        setState(() => _obscurePassword = !_obscurePassword),
                  ),
                ),
              ),
              if (_errorText != null) ...[
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                  decoration: BoxDecoration(
                    color: OceanicColors.redSoft,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: OceanicColors.redBorder),
                  ),
                  child: Text(
                    _errorText!,
                    style: const TextStyle(
                      color: OceanicColors.redDark,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 14),
              Row(
                children: [
                  SizedBox(
                    width: 22,
                    height: 22,
                    child: Checkbox(
                      value: store.rememberMe,
                      activeColor: OceanicColors.navy,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(5),
                      ),
                      onChanged: (v) => store.setRememberMe(v ?? true),
                    ),
                  ),
                  const SizedBox(width: 6),
                  const Expanded(
                    child: Text(
                      'Ingatkan Saya',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12.5,
                        color: OceanicColors.textBody,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  GestureDetector(
                    onTap: () => showOceanicSnack(
                      context,
                      'Hubungi Admin Pelabuhan Cilacap untuk reset kata sandi akun.',
                    ),
                    child: const Text(
                      'Lupa Password?',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: OceanicColors.primary,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),
              OceanicPrimaryButton(
                label: 'Masuk',
                onPressed: _handleLogin,
              ),
              const SizedBox(height: 24),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: OceanicColors.blueSurface,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: OceanicColors.blueBorder),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Akses Cepat Demo (Data Cilacap)',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: OceanicColors.navy,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: _DemoRoleButton(
                            label: 'Nakhoda\n555-001',
                            icon: Icons.directions_boat_rounded,
                            onTap: () {
                              store.quickLogin(UserRole.nahkoda);
                              context.go('/beranda');
                            },
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _DemoRoleButton(
                            label: 'Kru\n333-001',
                            icon: Icons.badge_rounded,
                            onTap: () {
                              store.quickLogin(UserRole.kru);
                              context.go('/beranda');
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Center(
                      child: TextButton(
                        onPressed: () {
                          store.quickLogin(UserRole.nahkoda, firstLogin: true);
                          context.go('/ganti-kata-sandi?first=1');
                        },
                        child: const Text(
                          'Coba alur Login Pertama (Ganti Kata Sandi)',
                          style: TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: OceanicColors.primary,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              Center(
                child: TextButton.icon(
                  onPressed: () => context.push('/koneksi-admin'),
                  icon: Icon(
                    store.isServerConnected
                        ? Icons.cloud_done_rounded
                        : Icons.cloud_sync_outlined,
                    size: 16,
                    color: store.isServerConnected
                        ? OceanicColors.greenDark
                        : OceanicColors.primary,
                  ),
                  label: Text(
                    store.isServerConnected
                        ? 'Terhubung ke Dashboard Admin'
                        : 'Koneksi Dashboard Admin (Web & MySQL)',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: store.isServerConnected
                          ? OceanicColors.greenDark
                          : OceanicColors.primary,
                    ),
                  ),
                ),
              ),
              Center(
                child: TextButton.icon(
                  onPressed: () => context.go('/welcome'),
                  icon: const Icon(Icons.arrow_back_rounded, size: 16),
                  label: const Text('Kembali ke Halaman Utama'),
                ),
              ),
            ],
          ),
        ),
        ),
      ),
    );
  }
}

class _DemoRoleButton extends StatelessWidget {
  const _DemoRoleButton({
    required this.label,
    required this.icon,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 10),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: OceanicColors.blueBorder),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 18, color: OceanicColors.navy),
              const SizedBox(width: 6),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: OceanicColors.navy,
                  height: 1.2,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
