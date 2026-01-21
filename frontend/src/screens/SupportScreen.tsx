import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';

export default function SupportScreen({ navigation }: any) {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: 'Làm cách nào để theo dõi đơn hàng của tôi?',
      answer:
        'Bạn có thể theo dõi đơn hàng trong phần "Đơn hàng của tôi". Chúng tôi sẽ cập nhật trạng thái và gửi thông báo cho bạn.',
    },
    {
      id: 2,
      question: 'Chính sách hoàn trả như thế nào?',
      answer:
        'Bạn có thể hoàn trả sản phẩm trong vòng 30 ngày kể từ ngày nhận. Sản phẩm phải ở tình trạng nguyên vẹn với tất cả bao bì gốc.',
    },
    {
      id: 3,
      question: 'Thời gian giao hàng bao lâu?',
      answer:
        'Thời gian giao hàng thường từ 2-5 ngày làm việc tùy thuộc vào khu vực. Các đơn hàng khẩn cấp có thể giao trong 1 ngày.',
    },
    {
      id: 4,
      question: 'Làm cách nào để liên hệ hỗ trợ khách hàng?',
      answer:
        'Bạn có thể liên hệ chúng tôi qua email, điện thoại hoặc chat trực tuyến. Chúng tôi phục vụ 24/7.',
    },
    {
      id: 5,
      question: 'Bạn có chấp nhận thanh toán như thế nào?',
      answer:
        'Chúng tôi chấp nhận thanh toán khi nhận hàng (COD), thẻ tín dụng, thẻ debit và các ví điện tử phổ biến.',
    },
  ];

  const contactInfo = [
    {
      icon: '📞',
      title: 'Gọi cho chúng tôi',
      value: '1800 - 1234',
      action: () => Linking.openURL('tel:18001234'),
    },
    {
      icon: '✉️',
      title: 'Email',
      value: 'support@shopai.com',
      action: () => Linking.openURL('mailto:support@shopai.com'),
    },
    {
      icon: '💬',
      title: 'Chat trực tuyến',
      value: '08:00 - 22:00 hàng ngày',
      action: () => Alert.alert('Chat', 'Tính năng chat sẽ sớm khả dụng'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hỗ trợ khách hàng</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Liên hệ với chúng tôi</Text>
          {contactInfo.map((info, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactCard}
              onPress={info.action}
            >
              <Text style={styles.contactIcon}>{info.icon}</Text>
              <View style={styles.contactContent}>
                <Text style={styles.contactTitle}>{info.title}</Text>
                <Text style={styles.contactValue}>{info.value}</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❓ Câu hỏi thường gặp</Text>
          {faqs.map(faq => (
            <TouchableOpacity
              key={faq.id}
              style={styles.faqCard}
              onPress={() =>
                setExpandedFaq(expandedFaq === faq.id ? null : faq.id)
              }
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{faq.question}</Text>
                <Text style={styles.expandIcon}>
                  {expandedFaq === faq.id ? '−' : '+'}
                </Text>
              </View>
              {expandedFaq === faq.id && (
                <Text style={styles.faqAnswer}>{faq.answer}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Additional Info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>📚 Thông tin bổ sung</Text>
          <TouchableOpacity style={styles.infoLink}>
            <Text style={styles.infoLinkText}>Điều khoản & Điều kiện</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoLink}>
            <Text style={styles.infoLinkText}>Chính sách bảo mật</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoLink}>
            <Text style={styles.infoLinkText}>Chính sách hoàn trả</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoLink}>
            <Text style={styles.infoLinkText}>Theo dõi đơn hàng</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Help Button */}
        <TouchableOpacity style={styles.helpButton}>
          <Text style={styles.helpButtonText}>🆘 Báo cáo vấn đề</Text>
        </TouchableOpacity>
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  contactIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  contactContent: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 12,
    color: '#666',
  },
  arrow: {
    fontSize: 20,
    color: '#ccc',
  },
  faqCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    elevation: 1,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  faqQuestion: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  expandIcon: {
    fontSize: 18,
    color: '#0066cc',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  faqAnswer: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    lineHeight: 18,
  },
  infoSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 15,
    overflow: 'hidden',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    padding: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLinkText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  helpButton: {
    backgroundColor: '#ff6b6b',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  helpButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
