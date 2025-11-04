import requests
import sys
import json
from datetime import datetime

class ShamrockKaraokeAPITester:
    def __init__(self, base_url="https://shamrock-karaoke.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": None,
                "error": None
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result["response_data"] = response.json()
                except:
                    result["response_data"] = response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result["error"] = error_data
                    print(f"   Error: {error_data}")
                except:
                    result["error"] = response.text
                    print(f"   Error: {response.text}")

            self.test_results.append(result)
            return success, result["response_data"] if success else {}

        except Exception as e:
            print(f"❌ Failed - Exception: {str(e)}")
            result = {
                "test_name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": "Exception",
                "success": False,
                "response_data": None,
                "error": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_user_registration(self, name="TestUser"):
        """Test user registration"""
        success, response = self.run_test(
            "User Registration",
            "POST",
            "users",
            200,
            data={"name": name}
        )
        return success, response.get('id') if success else None

    def test_admin_login(self, name="AdminTest"):
        """Test admin login"""
        return self.run_test(
            "Admin Login",
            "POST",
            "admin/login",
            200,
            data={"name": name}
        )

    def test_youtube_search(self, query="bohemian rhapsody"):
        """Test YouTube search functionality"""
        success, response = self.run_test(
            "YouTube Search",
            "GET",
            "youtube/search",
            200,
            params={"q": query}
        )
        return success, response

    def test_add_song(self, user_name="TestUser"):
        """Test adding a song to queue"""
        # First search for a song to get valid data
        search_success, search_results = self.test_youtube_search("test karaoke")
        
        if not search_success or not search_results:
            print("❌ Cannot test add song - YouTube search failed")
            return False, None

        video = search_results[0]
        success, response = self.run_test(
            "Add Song to Queue",
            "POST",
            "songs",
            200,
            data={
                "user_name": user_name,
                "video_id": video["video_id"],
                "video_title": video["title"],
                "thumbnail": video["thumbnail"]
            }
        )
        return success, response.get('id') if success else None

    def test_get_songs(self, status=None):
        """Test getting songs from queue"""
        params = {"status": status} if status else None
        return self.run_test(
            f"Get Songs ({status or 'all'})",
            "GET",
            "songs",
            200,
            params=params
        )

    def test_complete_song(self, song_id):
        """Test marking a song as completed"""
        return self.run_test(
            "Complete Song",
            "PATCH",
            f"songs/{song_id}/complete",
            200
        )

    def test_delete_song(self, song_id):
        """Test deleting a song"""
        return self.run_test(
            "Delete Song",
            "DELETE",
            f"songs/{song_id}",
            200
        )

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting Shamrock Karaoke API Tests")
        print("=" * 50)

        # Test 1: API Root
        self.test_root_endpoint()

        # Test 2: User Registration
        user_success, user_id = self.test_user_registration("TestUser123")

        # Test 3: Admin Login
        self.test_admin_login("AdminTest")

        # Test 4: YouTube Search
        youtube_success, youtube_results = self.test_youtube_search("bohemian rhapsody")

        # Test 5: Add Song (depends on YouTube search)
        song_id = None
        if youtube_success and youtube_results:
            song_success, song_id = self.test_add_song("TestUser123")

        # Test 6: Get Pending Songs
        self.test_get_songs("pending")

        # Test 7: Get All Songs
        self.test_get_songs()

        # Test 8: Complete Song (if we have a song)
        if song_id:
            self.test_complete_song(song_id)

        # Test 9: Get Completed Songs
        self.test_get_songs("completed")

        # Test 10: Delete Song (if we have a song)
        if song_id:
            # Add another song to delete
            delete_success, delete_song_id = self.test_add_song("DeleteTestUser")
            if delete_success and delete_song_id:
                self.test_delete_song(delete_song_id)

        # Print final results
        print("\n" + "=" * 50)
        print(f"📊 Final Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

    def get_failed_tests(self):
        """Get list of failed tests"""
        return [test for test in self.test_results if not test["success"]]

    def get_test_summary(self):
        """Get test summary for reporting"""
        failed_tests = self.get_failed_tests()
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": len(failed_tests),
            "success_rate": (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0,
            "failed_test_details": failed_tests
        }

def main():
    tester = ShamrockKaraokeAPITester()
    
    try:
        success = tester.run_comprehensive_test()
        
        # Print detailed summary
        summary = tester.get_test_summary()
        print(f"\n📈 Test Summary:")
        print(f"   Success Rate: {summary['success_rate']:.1f}%")
        print(f"   Total Tests: {summary['total_tests']}")
        print(f"   Passed: {summary['passed_tests']}")
        print(f"   Failed: {summary['failed_tests']}")
        
        if summary['failed_tests'] > 0:
            print(f"\n❌ Failed Tests:")
            for test in summary['failed_test_details']:
                print(f"   - {test['test_name']}: {test['error']}")
        
        return 0 if success else 1
        
    except Exception as e:
        print(f"💥 Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())