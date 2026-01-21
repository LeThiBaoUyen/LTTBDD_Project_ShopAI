import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';

export default function PoliciesScreen({ navigation }: any) {
  const [expandedPolicy, setExpandedPolicy] = useState<number | null>(null);

  const policies = [
    {
      id: 1,
      title: '📋 Điều khoản & Điều kiện',
      content: `ShopAI là một nền tảng thương mại điện tử kết nối người mua và người bán. Bằng cách sử dụng dịch vụ của chúng tôi, bạn đồng ý với các điều khoản này.

Trách nhiệm người dùng:
• Cung cấp thông tin chính xác khi đăng ký
• Bảo vệ mật khẩu của bạn
• Tuân thủ các luật pháp hiện hành
• Không thực hiện các hoạt động gây hại

Giới hạn trách nhiệm:
• ShopAI không chịu trách nhiệm cho các thiệt hại gián tiếp
• Chúng tôi không chịu trách nhiệm cho nội dung của bên thứ ba`,
    },
    {
      id: 2,
      title: '🔒 Chính sách bảo mật',
      content: `Chúng tôi coi trọng quyền riêng tư của bạn. Dữ liệu cá nhân của bạn được bảo vệ bằng:

Mã hóa:
• Tất cả dữ liệu được mã hóa SSL/TLS
• Mật khẩu được lưu trữ một cách an toàn

Sử dụng dữ liệu:
• Chúng tôi chỉ sử dụng dữ liệu của bạn cho các mục đích được nêu rõ
• Chúng tôi không bán dữ liệu cho bên thứ ba
• Bạn có thể yêu cầu xóa dữ liệu của bạn bất cứ lúc nào`,
    },
    {
      id: 3,
      title: '↩️ Chính sách hoàn trả',
      content: `Chúng tôi muốn bạn hài lòng với mua hàng của mình. Nếu bạn không hài lòng:

Điều kiện hoàn trả:
• Hoàn trả trong vòng 30 ngày kể từ ngày nhận hàng
• Sản phẩm phải ở tình trạng nguyên vẹn
• Phải có tất cả các bao bì gốc

Quy trình hoàn trả:
• Liên hệ với dịch vụ khách hàng để yêu cầu hoàn trả
• Gửi lại sản phẩm theo địa chỉ được cung cấp
• Hoàn tiền sẽ được xử lý trong 5-7 ngày làm việc`,
    },
    {
      id: 4,
      title: '🚚 Chính sách giao hàng',
      content: `Thông tin về giao hàng và vận chuyển:

Phí vận chuyển:
• Miễn phí vận chuyển cho đơn hàng trên 200,000₫
• Phí vận chuyển tiêu chuẩn: 25,000₫
• Giao hàng nhanh 1 ngày: 50,000₫

Thời gian giao hàng:
• Giao hàng tiêu chuẩn: 2-5 ngày làm việc
• Giao hàng nhanh: 1 ngày làm việc
• Thời gian giao hàng có thể thay đổi theo mùa`,
    },
    {
      id: 5,
      title: '💰 Chính sách thanh toán',
      content: `Các phương thức thanh toán được chấp nhận:

Thanh toán trực tiếp:
• Thanh toán khi nhận hàng (COD)
• Thẻ tín dụng / Debit
• Ví điện tử (Momo, Paypal, Google Pay)

Bảo mật thanh toán:
• Tất cả giao dịch được bảo vệ bằng mã hóa
• Chúng tôi không lưu trữ thông tin thẻ
• Chúng tôi tuân thủ tiêu chuẩn PCI DSS`,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chính sách</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.introCard}>
          <Text style={styles.introTitle}>📖 Chính sách của ShopAI</Text>
          <Text style={styles.introText}>
            Tìm hiểu thêm về các chính sách, điều khoản và điều kiện của chúng
            tôi. Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi.
          </Text>
        </View>

        {policies.map(policy => (
          <TouchableOpacity
            key={policy.id}
            style={styles.policyCard}
            onPress={() =>
              setExpandedPolicy(expandedPolicy === policy.id ? null : policy.id)
            }
          >
            <View style={styles.policyHeader}>
              <Text style={styles.policyTitle}>{policy.title}</Text>
              <Text style={styles.expandIcon}>
                {expandedPolicy === policy.id ? '−' : '+'}
              </Text>
            </View>
            {expandedPolicy === policy.id && (
              <Text style={styles.policyContent}>{policy.content}</Text>
            )}
          </TouchableOpacity>
        ))}

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>❓ Cần thêm trợ giúp?</Text>
          <Text style={styles.footerText}>
            Nếu bạn có bất kỳ câu hỏi nào về chính sách của chúng tôi, vui lòng
            liên hệ với đội hỗ trợ khách hàng.
          </Text>
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>📞 Liên hệ hỗ trợ</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    fontSize: 16,
    color: '#0066cc',
    fontWeight: '600',
    width: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 10,
  },
  introCard: {
    backgroundColor: '#e8f0ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
  },
  introTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0066cc',
    marginBottom: 6,
  },
  introText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
  },
  policyCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    elevation: 1,
    overflow: 'hidden',
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  policyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  expandIcon: {
    fontSize: 18,
    color: '#0066cc',
    fontWeight: 'bold',
  },
  policyContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  footerCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 1,
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 18,
  },
  contactButton: {
    backgroundColor: '#0066cc',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
